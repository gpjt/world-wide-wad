# Voice chat: findings and discussion before any design

**Status, 28 December 2026: voice chat is built, and every site has
it.** Milestone 8 was called done by Giles on 22 December 2026. This
file is the background from before it was designed, kept as it was
written; `DESIGN.md` (decision 32, and milestone 8) and core's
`docs/VOICE.md` say what was built.

Notes from 17 December 2026, the day voice went from "Someday, maybe"
to milestone 8 (`DESIGN.md`, "Milestones"). **Nothing here is built,
and nothing here is a design.** This file records Giles's sketch, what
Claude measured, looked up and reasoned about it that day, and what
the two agreed, so that whoever designs milestone 8 starts from the
evidence and not from a memory of it.

Added on 19 December 2026, when Giles took the milestone up: what he
confirmed that day, a draft of the server's side in fifteen points
for him to answer ("A draft of the server's side"), and what three
throwaway trial pages found on his own devices ("What the trials
found"; "Where the trials stand" is the short of it). He answered
the draft the same day: decision 32 in `DESIGN.md`. The server's
side was built in core that day, and a first cut of the page's side
in Amagasa Street (its `docs/DESIGN.md`, "Voice: a first cut"), so
"nothing here is built" above is how things stood on the 17th.

When voice is designed, its decisions go in `DESIGN.md` with numbers
of their own, and any change to the protocol goes in core's
`docs/PROTOCOL.md` and `protocol.py` as well. This file stays as the
background to them.

## What each claim rests on

Each claim below is marked as one of these:

- **Measured**: on 17 December 2026, with the scripts in the appendix.
- **Looked up**: in a source that is named, fetched that day.
- **Read**: in the project's own code or documents.
- **Arithmetic**: worked out from figures given beside it.
- **From memory**: Claude's recollection, checked against nothing.
- **Estimate**: reasoned, with the reasoning given, and not measured.

## Giles's sketch

Giles, 17 December 2026, offered "as conceptual only":

> Each denizen who has switched on their mic (and given permission in
> the browser, of course) sends an audio stream to the server, probably
> gated so that nothing is sent when they are silent or quiet. For each
> denizen who is receiving audio, details tbd, the server mixes an
> audio stream that combines all of the incoming speech within some
> radius, with volume scaled so that more distant people are quieter
> than closer.

He asked whether it was plausible, and what it would cost in network
and CPU, "especially on the server". Later that day he made it
milestone 8: "I feel it might be game changing."

## The short answer

It is plausible, and at this project's scale it is cheap. A place
holds at most 50 denizens (read: `MAX_PEOPLE` in core's `room.py`),
and only denizens would talk or listen.

One part of the sketch was turned round in discussion: the server
does not mix. It chooses whose voice each listener is sent, by the
radius, and forwards the sound untouched. Each listener's browser
decodes the voices and sets their volume by distance. The reasons are
under "Why forward and not mix".

## The two designs

**The server mixes** (the sketch as given). For every 20 ms of sound
the server decodes each talker's packet, adds up a different mix for
each listener, and encodes each mix again. The mixes differ because
the volumes depend on each listener's distances, and because nobody
should hear themselves. The server needs a codec, a buffer for each
incoming voice to line the voices up in time, and a steady 20 ms
clock.

**The server forwards and the browser mixes.** The server works out
who is in earshot of whom, from positions it already holds and
checks, and passes each talker's packets, unopened, to the listeners
in earshot. The browser decodes each voice it is sent and plays it at
a volume, and if wanted from a direction, that it works out from
where that person stands.

In both, a talker's browser sends one stream, and nothing while its
owner is silent. In both, the server alone decides who may hear whom,
so a page that has been tampered with cannot listen across a place.

## What they cost, side by side

CPU is a share of one core of the machine the measurements were made
on, a fast desktop (see "What was measured"). In every row, everyone
is in earshot of every talker, which is the worst case; a radius can
only lower both columns.

| | The server mixes | The server forwards |
|---|---|---|
| Server CPU, 30 people, 3 talking (measured) | 15% | 4% |
| Server CPU, 50 people, 3 talking (estimate, from the measured cost of one listener and of one packet) | 15 to 30% | 3 to 7% |
| Server CPU, 150 people, 4 or 5 talking (measured; three times what a place allows) | 43 to 76% | 14% |
| Server CPU, nobody talking (by design: nothing arrives) | none | none |
| Server sends, 30 people, 3 talking (arithmetic) | 1.2 Mbit/s | 3.5 Mbit/s |
| Server sends, 50 people, 3 talking (arithmetic) | 2.0 Mbit/s | 5.9 Mbit/s |
| Each listener receives (arithmetic) | 40 kbit/s | 40 kbit/s for each voice in earshot |
| Each talker sends (arithmetic) | 40 kbit/s | 40 kbit/s |
| Delay added at the server | 50 to 100 ms (estimate) | 1 to 3 ms (measured on one machine, with no network) |

## What was measured

**On what.** One CPU of a desktop machine (an Intel Core i7-13700KF),
with the process pinned to it. Python 3.14.2; PyAV 19.1.0, whose
bundled libopus did the encoding and decoding; numpy 2.5.5;
`websockets` 16.1.1, within what core's `pyproject.toml` allows.

**The sound.** Not speech: a made-up signal like it. A pitch that
wanders by up to 50 Hz around its centre (125 Hz for the one voice
below, 260 to 320 Hz for the talkers in the mixer), with 35 harmonics
shaped by three formants, swelling and fading four times a second,
and a little noise. Opus at 48 kHz, one channel, 20 ms frames, a target of
24 kbit/s at a variable rate, in its "voip" mode.

**One voice.**

| | Time for one 20 ms frame | Share of the core |
|---|---|---|
| Encode, complexity 10 (the default) | 126 microseconds | 0.63% |
| Encode, complexity 5 | 98 microseconds | 0.49% |
| Encode, complexity 0 | 48 microseconds | 0.24% |
| Decode | 20 microseconds | 0.10% |

The encoder produced 20.0 to 21.3 kbit/s for the one voice.

**A whole mixer.** Each tick: decode every talker, mix for every
listener with a different volume for each pair, encode every mix.
Every listener hears every talker.

| Listeners | Talking | Complexity | Work every 20 ms | Share of the core | Of which encoding | Sent to each listener |
|---|---|---|---|---|---|---|
| 30 | 3 | 10 | 2.98 ms | 14.9% | 2.86 ms | 25.3 kbit/s |
| 30 | 3 | 5 | 3.11 ms | 15.6% | 3.00 ms | 22.7 kbit/s |
| 150 | 5 | 10 | 8.58 ms | 42.9% | 8.34 ms | 28.3 kbit/s |
| 150 | 5 | 5 | 15.19 ms | 75.9% | 14.92 ms | 22.8 kbit/s |

- Nearly all of it is encoding, one encode for each listener.
  Decoding took 0.09 to 0.17 ms a tick, and the adding up 0.02 to
  0.10 ms.
- One listener therefore costs 57 to 104 microseconds a tick in these
  runs, 0.3 to 0.5% of the core, and 0.6% by the figure for one voice
  alone.
- An earlier run, not pinned to one CPU and with mixes loud enough to
  clip, gave 18.0%, 15.6%, 46.3% and 75.4% for the same four rows.
- **Not explained:** with 150 listeners and 5 talking, complexity 5
  cost more than complexity 10, both times. A guess, not checked: at
  the higher setting the encoder analyses the sound, and may have
  taken a mix of five voices for music, which it encodes by a cheaper
  method. The higher rate it sent (28.3 against 22.8 kbit/s) fits
  that.

**A server that only forwards.** A `websockets` server that passes
every binary message to every other connection with `broadcast()`,
which is how core's server relays moves (read: `app.py`). One process
held all the connections; some of them each sent a 120-byte packet
every 40 ms for ten seconds, in real time. That is 24 kbit/s of sound
as two 20 ms frames a packet. The packets were random bytes, which do
not compress, as Opus does not. The server was pinned to one CPU and
the load kept to others; the server's CPU is what Python's own
`time.process_time()` counted over the ten seconds.

| People | Talking | Compression | Server CPU | Packets out a second | Server CPU for each packet out | Delay, median | Delay, 99th percentile |
|---|---|---|---|---|---|---|---|
| 30 | 3 | off | 3.84% | 2,175 | 17.6 microseconds | 1.18 ms | 3.60 ms |
| 150 | 4 | off | 13.78% | 14,900 | 9.2 microseconds | 3.36 ms | 9.50 ms |
| 150 | 12 | off | 20.83% | 44,476 | 4.7 microseconds | 2.04 ms | 7.70 ms |
| 30 | 3 | on (the library's default) | 9.88% | 2,175 | 45.4 microseconds | 1.48 ms | 5.13 ms |

- Every packet arrived: the counts out were exactly the counts in
  times the number of other people.
- **Compression costs two and a half times as much**, for nothing:
  the sound is compressed already. Core's server leaves the library's
  default on (read: `serve()` in `app.py` is given no `compression`),
  which suits the JSON it sends now.
- The delay includes the load-making process's own share, so it is an
  upper limit on the server's.
- The cost of a packet fell as more were sent. Not looked into.

**What the measurements do not show.**

- Another machine. A small rented server's core is probably 2 to 4
  times slower than this one (estimate, not measured). Running the
  scripts on the machine the sites are deployed on would replace the
  estimate.
- Real speech, or a real microphone's noise.
- A network. Everything was on one machine. There was no TLS either;
  in the deployed sites that is the work of the nginx in front (read:
  the site template's `docs/DEPLOY.md`), not of the Python server.
- 50 people, which is what a place allows. The rows for 150 are
  beyond it: 150 is the limit on watchers (`MAX_WATCHERS`), and was
  taken for the limit on people by mistake. The figures for 50 in the
  table above are worked out from the others.
- A radius. Everyone heard everyone.
- A mixer or a relay as they would really be written. These are the
  least code that does the work, with no buffers, no clock and no
  earshot.

## Worked out by arithmetic

- **About 40 kbit/s on the wire for one voice.** Opus at 24 kbit/s,
  sent as 25 packets a second of 120 bytes each. Around each packet
  go about 76 bytes of headers: WebSocket 2 (6 from a browser), TLS
  22, TCP 32, IP 20 (the sizes are from memory). That makes 196 bytes
  25 times a second: 39.2 kbit/s. With one 20 ms frame a packet it
  would be 54 kbit/s. TCP's acknowledgements going the other way,
  about 5 kbit/s, are not counted.
- **What the server sends.** Mixing: 40 kbit/s to each listener who
  has anyone to hear, so 1.2 Mbit/s for 30 and 2.0 Mbit/s for 50.
  Forwarding: 40 kbit/s to each listener for each voice in earshot.
  With 3 talking and everyone in earshot that is 87 streams for 30
  people (3.5 Mbit/s) and 147 for 50 (5.9 Mbit/s). If no listener is
  sent more than four voices, it can never pass 8 Mbit/s for 50.
- **An hour of 20 people with someone always talking.** Mixing: 20
  listeners at 40 kbit/s for 3,600 seconds is 360 MB. Forwarding,
  with one and a half voices on average: about 540 MB.
- **Forwarding next to walking.** The protocol lets a visitor send
  about 10 moves a second, and the server relays each to everyone
  (read: core's `docs/PROTOCOL.md`). Thirty people all walking are
  30 × 10 × 29 = 8,700 messages a second. Three of them talking add
  3 × 25 × 29 = 2,175. Forwarding voice is a lighter load than the
  one the server already carries when a full place is on the move.

## Looked up

In MDN's browser-compat-data on GitHub, its main branch, on 17
December 2026: the files `api/AudioEncoder.json`,
`api/AudioDecoder.json` and `api/WebTransport.json`.

| | Chrome | Firefox | Safari |
|---|---|---|---|
| `AudioEncoder` and `AudioDecoder` (the browser's own audio codecs, part of WebCodecs) | 94, on desktops and Android | 130 on desktops; **not on Android** | 26, on Macs and iPhones |
| `WebTransport` | 97 | 114, on desktops and Android | 26.4 |

Where the data says only that a phone's browser "mirrors" the
desktop one, the desktop's version is given here.

The same data lists an Opus configuration for the encoder in Chrome
110, Firefox 130 and Safari 26, and two of its settings (`application`
and `signal`) in Chrome 126 only. The measurements above used the
"voip" application, which by that data only Chrome can ask for.
Whether the other settings voice would want work in each browser is
not recorded there and was not checked.

## From memory, and not checked

- Chrome's echo canceller used not to cancel sound that a page played
  through Web Audio, only sound that arrived by WebRTC. It may have
  changed since.
- An iPhone changes how it handles sound while the microphone is on:
  what plays may become quieter or thinner or move to another
  speaker, and a Bluetooth headset drops to the quality of a phone
  call.
- Echo cancelling, noise suppression and automatic gain are asked for
  when the page opens the microphone, and do not depend on WebRTC.
- Opus needs 6.5 ms of look-ahead beyond its 20 ms frame.
- Web Audio has a node (`PannerNode`) that places a sound in space
  and fades it with distance, given where the listener stands and
  faces.
- Safari 26 on an iPhone means iOS 26. An iPhone on an older system
  has no `AudioEncoder`.
- A build of Opus in WebAssembly could stand in where a browser has
  no codec of its own. Its size was not looked up.
- WebRTC's established media servers (LiveKit, mediasoup, Janus) are
  not written in Python. One Python implementation exists, `aiortc`,
  with heavy compiled dependencies.
- Python dropped `audioop` from its standard library in 3.13, so
  adding sound up in Python means numpy or something like it.
- Talk is comfortable below about 150 ms from mouth to ear and
  acceptable up to about 400 ms.
- Chromium can be started with a made-up microphone fed from a file,
  which would let the tests have two browsers talk.

## Estimates, with their reasoning

- **A mixer adds 50 to 100 ms.** It must hold each incoming voice for
  40 to 60 ms to line the voices up, and then encode again, which
  takes a frame and the look-ahead. The listener's browser then
  buffers what arrives, as it would have anyway. When the server only
  forwards, that one buffer at the listener covers both halves of the
  journey.
- **150 to 300 ms from mouth to ear over a WebSocket, on a good
  connection.** A frame (20) and the look-ahead (6.5); the network up
  and down (20 to 50 each way); a buffer at the listener (60 to 100);
  the device's own output (10 to 40).
- **Direction worked out by the server would trail a turn by a
  quarter of a second or more.** The server learns of a turn from the
  visitor's next move, which may be 100 ms away, and the changed mix
  then makes the whole journey back, buffer included. It would also
  mean encoding in stereo for every listener, which was not measured.
  In the browser the sound follows a turn at once.
- **A mixer written in Python is the fragile part.** It would share
  one event loop with presence, and anything that held the loop for
  20 ms would be a break in the sound for everyone. It would want a
  thread or a process of its own.
- **Over TCP, speech will stall on a poor connection.** One lost
  packet holds up everything behind it. The page must skip ahead when
  it falls behind, or the delay grows.

## Why forward and not mix

As put to Giles, most important first:

1. **The server stays a relay.** Forwarding needs no codec and no new
   dependency: it is a small, plain piece of Python that decides who
   is in earshot of whom. A mixer brings libopus and numpy into core,
   against decision 11 (`websockets` as the only runtime dependency),
   and with them a 20 ms clock, a buffer for each talker and an
   encoder for each listener. Giles reads the server's code; the
   design note's "Not in scope" already says of the server that it
   relays and does not simulate.
2. **Less delay**, by the estimate above.
3. **Direction as well as distance.** The browser can place each
   voice to the left, the right or behind, and follow the listener's
   turning at once. A mix made by the server can only be louder or
   quieter, or must trail the turn.
4. **Muting someone is the listener's own business.** The browser
   simply does not play that voice. With a mixer it is a message to
   the server and a list for it to keep.
5. **Less CPU**, by the measurements: about a quarter as much.

What mixing has in its favour: one stream to each listener however
many are talking, and less work in the page, which decodes one voice
and not several. Sending each listener only the nearest few voices
gets most of the first. Claude suggested four; the number was not
discussed.

What forwarding gives away: the page holds each voice separately, so
a page that has been tampered with could turn a faint voice at the
edge of earshot up to full. It still cannot hear anyone the server
has not put in earshot.

**Giles's check of the trade**, the same day: "if I understand it
correctly we can get the same interface either way (even
orientation-based volume could work on the server side). But server
side mixing has higher cpu load there, and delay. Client side has a
higher bandwidth cost outbound. Is that accurate?" It is, with three
things added:

- The interface can be nearly the same. Direction from the server is
  possible, since the server knows which way each visitor faces, but
  it trails a turn (the estimate above).
- The extra bandwidth is in what the server sends and what each
  listener receives. What a talker sends is the same in both.
- His summary leaves out the difference Claude weighs most, which is
  the first reason above: what a mixer puts into core's server.

## How the sound travels between a browser and the server

This is the larger choice, and it is separate from the one above.

**Over a WebSocket, with the browser's own Opus codec.** The page
opens the microphone, encodes with `AudioEncoder`, and sends the
packets as binary messages; it decodes what it is sent with
`AudioDecoder` and plays it through Web Audio.

- For: all of it is the project's own plain code. The server's part
  is small. It should run wherever the sites do now. PythonAnywhere
  passed WebSockets when Giles tried the site template there (read:
  `DESIGN.md`, milestone 7); sound over them there is untried.
- Against: it is TCP, so speech stalls on a poor connection
  (estimate). The page needs its own code to gate the microphone,
  encode, buffer each voice and play it, where WebRTC would bring all
  of that. Echo cancelling may not cover sound the page plays itself
  (from memory). Firefox on Android and iPhones before iOS 26 lack
  the codec (looked up; from memory) and would need the WebAssembly
  one or go without.

**WebRTC**, which is what browsers provide for calls.

- For (from memory): it is made for this. It copes with lost packets
  and uneven arrival, and echo cancelling works with it.
- Against: it needs a media server beside the project's own, none of
  the established ones being Python (from memory), and open UDP
  ports. It would probably not run on PythonAnywhere (estimate; Giles
  thought the same).

**Also looked at, and not raised with Giles on the day:**

- **WebTransport**: packets to the server that are allowed to be
  lost, so nothing stalls behind them. Safari has had it only since
  26.4 (looked up). It needs HTTP/3 all the way to the Python server,
  which nginx does not pass on (from memory), so it would not run on
  PythonAnywhere either.
- **Browsers sending straight to each other**, with the server only
  introducing them. No sound would pass through the server at all.
  Against it (from memory and by reasoning): some pairs of browsers
  cannot reach each other without a relay; each visitor's network
  address is shown to the others; a talker sends once for every
  listener; the server can no longer enforce earshot, only refuse an
  introduction; and making a connection takes a second or more, which
  is long when walking up to someone.

## Sending nothing while silent

Giles's sketch had the sound "gated so that nothing is sent when they
are silent or quiet", and every cost above assumes it. He asked later
on 17 December 2026 whether it can be done: "We don't want silent
people wasting bandwidth." It can, and it is the page's work, before
anything is encoded, so the server never sees silence. None of what
follows has been tried.

- **A gate in the page.** The page holds the microphone's sound as
  plain samples before it encodes them (from memory: Web Audio hands
  a page those samples). It measures how loud each short piece is,
  and encodes and sends only while that is above a threshold. Below
  it, nothing is sent at all.
- **What a gate needs to sound right** (from memory, of how such
  gates are usually made):
  - It stays open for a few tenths of a second after the level drops,
    so that the ends of words and the gaps between them are not cut.
  - It keeps the last moment of sound in hand and sends that first
    when it opens, or the start of each first word is lost.
  - Its threshold cannot be one fixed number, because microphones and
    rooms differ. Either it follows the background level it hears
    when nobody speaks, or the visitor is given a control, or both.
    The browser's own noise suppression and automatic gain, asked for
    when the microphone is opened, even things out before the gate
    sees them.
- **Opus's own way.** The browser's encoder can be told to stop
  sending in silence: `usedtx`, in the Opus part of its configuration
  (looked up: the W3C's Opus registration for WebCodecs, a draft
  dated 24 September 2026). MDN's page for `AudioEncoder.configure()`
  says that it "reduces the bitrate during silence or background
  noise", and that with it on "only one frame is encoded every 400
  milliseconds". It judges by speech and not by loudness alone (from
  memory), so a steady fan should not hold it open. Against relying
  on it alone: it still sends that frame every 400 ms, and MDN's
  compatibility data has no entry for `usedtx`, so which browsers
  honour it is not known.
- **Both together** is what Claude would try. The page's gate decides
  whether anything is sent, and is the project's own plain code. The
  encoder's setting is turned on as well, for what it is worth in
  each browser.

Two things follow that are not about bandwidth:

- **The gate decides who is talking.** The mark over a head, and
  which voices a listener is sent when only the nearest few are, both
  come from who is sending. A microphone left open with no gate would
  take one of those few places from someone speaking.
- **The server cannot make a page gate**, since a page can be
  tampered with. It can limit what one person sends, as it limits
  moves and chat, so that the worst a page can do is one steady
  stream, sent only to those in earshot.

## What was agreed on 17 December 2026

Numbered as they were put to Giles.

1. **The server forwards and does not mix.** Giles: "OK", followed by
   the check quoted above.
2. **WebSockets first.** Giles: "WebSockets first, I think. WebRTC
   likely would not work on PythonAnywhere, as you say."
3. **Voice by radius goes ahead without waiting for text chat to
   change.** This is Claude's reading and was not said in so many
   words: asked whether that was acceptable, Giles asked what the old
   entry had meant (below), and then made voice a milestone, leaving
   proximity chat under "Someday, maybe". Text chat is as it was:
   everyone in a place reads everything.
4. **Bots are sent no voice unless the site's owner allows it.** A
   bot is an ordinary client (decision 5), so without this a bot
   could be sent what people say aloud and keep it. Giles: "Yes,
   agreed. It could be really nifty but it comes with risks."
5. **Voice is off unless a site's owner turns it on, and the radius
   is in the place file.** Giles: "Yes. Perhaps 0m proximity means
   'off' and would be the default." Claude added two things, which
   Giles has not answered: a place file with no such setting should
   mean 0, so that no existing place file changes; and the radius
   should be only what the server enforces, with how the volume falls
   away inside it left to each page, as how a visitor is drawn is.
6. **No code yet.** Giles: "Don't start coding please, right now this
   is just an idea." Making it a milestone later that day did not
   change that; he has not said to begin.

**Confirmed by Giles on 19 December 2026**, which settles what was
Claude's reading or addition in 3 and 5 above:

- Text chat stays as it is for now, while voice goes by radius.
- A place file with no radius means no voice.
- How the volume falls away within the radius is each page's
  business. Giles, of point 1: several voices are streamed to each
  denizen, and mixed by that visitor's browser, by the page's code.

The same day he gave the order of building, as a strategy and not yet
as leave to start: the server's side in core; the page's side in
Amagasa Street first, to work the bugs out there; then in a second
page; and then a decision on how to make it something sites share.

**What "would want proximity settled first" meant.** The design
note's entry for voice under "Someday, maybe" said that from 15
December 2026 (the entry is quoted in that note's milestone 8 since
28 December, when it was taken off the list). Giles had asked that day for voice to be listed there
("Do we already have voice chat there? If not, we should."). Claude
wrote the entry and added the clause unasked; the two never discussed
it. Its sense there: the entry called voice "talking aloud to the
people near you", and the project had no rule for who is near. The
entry beside it says that everything said goes to everyone, and that
hearing only people nearby would change the protocol. So it meant
that how hearing by distance works had to be decided, not that text
chat had to change before voice could be built. Giles's sketch
decides it for voice: the server decides, by a radius that each site
sets.

## Not yet worked out

These are Claude's, and none has been discussed with Giles unless it
says so.

1. **What the server tells the page**: that voice is on, and the
   radius; and who is talking, which it knows from who is sending, so
   that a page can mark them.
2. **The edge of earshot**: how often the server works out who hears
   whom, and how it avoids a voice cutting in and out for someone
   standing on the line.
3. **How many voices one listener is sent at once.**
4. **Whether voice shares the place's connection or has its own.**
   One connection is simpler and is already known to be a denizen's.
   Against it: the place's connection compresses everything, which
   cost two and a half times as much for sound (measured), and the
   library has no switch for a single message (from memory). The
   limit of 4,096 bytes a message is ample either way (read: core's
   `docs/PROTOCOL.md`).
5. **Keeping the way sound travels apart from the rest**, so that
   WebSockets can give way to something else later without the
   earshot rule or the page's playing of voices changing.
6. **A listener who falls behind.** Sound that is late is worth
   nothing. The server should drop it for that listener and not queue
   it, which TCP will otherwise do for it.
7. **A button held to talk, as well as the gate or in place of it.**
   The gate is in the sketch ("Sending nothing while silent"). On a
   phone a thumb is already on the joystick, which is against a
   button. Still to settle for the gate: how its threshold is found,
   how long it stays open after a word ends, and whether the visitor
   is given a control for it.
8. **Hearing without a microphone.** Listening should not need the
   microphone's permission. Browsers let a page make sound only after
   a tap (from memory), which joining in provides.
9. **Muting one person, and a volume for all voices.**
10. **Walls.** The server knows of none (read: core's
    `docs/PROTOCOL.md`), so a voice carries through them. A page
    could muffle a voice by its own geometry, but would still be sent
    it.
11. **Height.** The server measures a move along the ground unless
    the place file says `height_counts`, as Nerathis's does (read:
    the same). Earshot wants the same choice.
12. **Watchers.** Today a watcher is sent `…` when someone speaks in
    text (read: the same). Whether a watcher is shown that someone
    is talking. The sketch gives sound to denizens only.
13. **Bots, in detail.** Where the owner says that a bot may have
    voice, and whether that means hearing, speaking or both. A bot
    that only speaks carries less risk than one that hears.
14. **Nothing kept.** Chat is live only (decision 12). A server that
    forwards never opens the sound, and must not store it.
15. **Moderation.** Voice leaves no text, as the old entry said.
    Sign-in and the list of allowed people are the gate, and muting
    is the listener's tool. Whether a site's owner needs more is
    open.
16. **Text chat and the radius.** Still under "Proximity and chat" in
    the design note.
17. **Tests.** Every test in the project runs in headless Chromium
    (read: `CLAUDE.md`). Two browsers talking can probably be tested
    with a made-up microphone (from memory). Echo, iPhones and poor
    connections can only be tried by people.

## A draft of the server's side, for Giles to answer

Written by Claude on 19 December 2026, at Giles's asking, after he
confirmed the points above and said where the building would go: the
server's side in core, the page's side in Amagasa Street first.
**Giles answered all fifteen later that day, and what he settled is
decision 32 in `DESIGN.md`**, which is where to read what was
decided. He agreed nine as they stand (D5, D7, D9 to D15) and the
rest in substance, with three things changed or asked:
how many voices a listener is sent goes in the place file beside the
radius (D1, D2, D8); the page is sent the whole address of the
WebSocket for sound, ticket and all, so that a later server could
hand voice to another (D3, D4); and he wondered whether the limits
of D6 should be settings (they are, with no ceiling on them or on
the number of voices; and the address may be relative). What follows
is the draft as it was put to
him, kept for its reasons. Each point is a proposal with its reason
and what else could be done; what goes into the protocol goes into
core's `docs/PROTOCOL.md` when it is built. The
points that only a page need settle (the gate, a button to talk,
muting, volume, walls) are left out: they can be found out in the
street.

The trials under "What to try first" could change D2, D3 and D9, and
nothing else here. As far as they were run on 19 December 2026 they
changed none of them ("Where the trials stand").

**Turning it on, and telling the page**

- **D1. The place file says `"voice": {"radius": 12}`.** Metres. No
  `voice`, or a radius of 0, is no voice (agreed). An object and not a
  bare number, so that a later setting has somewhere to go.
- **D2. The page is told in `welcome`**, with `"voice": {"radius": 12,
  "voices": 4}`, and not told at all where voice is off. Only a
  denizen gets `welcome`, so a watcher learns nothing of voice. The
  protocol's version stays 1: both sides already ignore what they do
  not know (read: `docs/PROTOCOL.md`), so an old page on a new server
  has no voice and breaks nothing, and a new page on an old server
  sees no `voice` and offers none.

**How the sound travels**

- **D3. A second WebSocket, at `/voice`, for sound only.** This is
  the point Claude is least sure of. The other way is to send sound as
  binary messages on the connection a visitor already has.
  - For a second connection:
    - *Compression.* The place's connection compresses every message,
      which suits its JSON and cost two and a half times the CPU for
      sound (measured, above). The library compresses every data
      message on a connection that has compression, with no switch
      for one message (read: `permessage_deflate.py` in `websockets`
      16.1.1, "we always encode messages"). A connection for sound is
      simply opened without it.
    - *Stalls kept apart* (estimate). On one connection a lost packet
      of moves holds up the sound behind it, and the other way round.
      On two, each stalls alone.
    - *A listener who falls behind* (D9) is easier to see and to act
      on when the connection carries nothing that must arrive.
    - *The seam.* If WebSockets have to give way to something else
      for sound, it is this connection that changes, and `/ws` is as
      it was (point 5 of "Not yet worked out").
  - Against it: more to build and to read. The server has to know
    which denizen a voice connection belongs to (D4), and to close it
    when that denizen leaves. Two connections a visitor; whether
    PythonAnywhere minds is not known.
  - The other way is about fifteen lines shorter in the server if
    compression is left on for sound, and needs its own piece of code
    to leave it off (an extension of the library's, which is a public
    interface; not tried).
- **D4. A voice connection is opened with a ticket.** A denizen's
  page sends `{"type": "voice"}` on its ordinary connection and is
  sent `{"type": "voice", "ticket": "..."}`: random, good for one use
  and for thirty seconds. It opens `/voice?ticket=...`. The server
  refuses any other request for `/voice` before the WebSocket is
  made, checks `Origin` as it does for `/ws`, and allows one voice
  connection a denizen. Asked for again, a new ticket is given, which
  is how a page gets its voice back after the connection drops. The
  sign-in cookie cannot do this job: it says who the browser is, not
  which of that person's tabs is the denizen.
- **D5. The server does not open the sound.** A message from a page
  is bytes. The server puts the speaker's id in front (four bytes)
  and passes it on. What the bytes are is the business of core's
  client code, written down in `docs/PROTOCOL.md` as what that code
  sends, so that another client can speak it: one byte for the format
  (1: Opus, 48 kHz, one channel, 20 ms a frame), two bytes that count
  20 ms steps since the speaker's stream began, so that a listener
  knows where a frame belongs after a pause, and then one frame.
  Nothing is kept and nothing is logged but counts (decision 12 for
  chat; point 14).
- **D6. A limit on what one page may send**: 6,000 bytes a second
  (twice what 24 kbit/s of speech comes to), 12,000 at once, and no
  message over 1,200 bytes. More is dropped without a word, as moves
  are. The server cannot make a page gate its microphone; this is
  what bounds a page that does not.

**Who hears whom**

- **D7. Earshot is the radius, measured as a move is**: along the
  ground, or in all three directions where the place file says
  `height_counts` (point 11), between the positions the server
  already holds. (Changed on 21 December 2026: a straight line,
  height included, in every place, and the setting, renamed
  `max_speed_counts_height`, has no part in it. `DESIGN.md`,
  decision 32, has why.) A listener comes into a speaker's earshot at the
  radius and goes out of it at 1.15 times the radius, so that someone
  standing on the line does not flicker (point 2). The page is
  expected to bring the volume to nothing at the radius, so the edge
  is not heard. Worked out afresh at most four times a second, and at
  once when someone starts to speak.
- **D8. At most four voices to a listener**: the four nearest of
  those speaking in earshot. A constant in the server and told to the
  page (D2), not a setting, until a site wants another number. It is
  there for a phone in a crowd: each voice is 25 kbit/s to receive
  and a decoder to run (point 3).
- **D9. A listener who falls behind is skipped, and the page throws
  away what comes late.** Two things, because the first may not be
  enough. The page drops sound that arrives too late to play (the
  third trial page does this already). The server leaves a listener
  out while more than a few thousand bytes are waiting to go to them.
  **Not known:** how much of a slow listener's queue the server can
  see at all, with nginx and the kernel's own buffers between it and
  the visitor. To be measured before the number is chosen.
- **D10. No message says who is speaking.** A page marks whoever it
  is being sent sound from. Someone out of earshot, and a watcher,
  are shown nothing (point 12): the server then needs no timer to
  notice that a speaker has stopped. The other way, a `talking`
  message to everyone, can be added later without changing this.

**Who may**

- **D11. Denizens only.** A watcher has no `welcome` and so no
  ticket.
- **D12. No bot, for now.** A bot is refused a ticket, so it neither
  hears nor speaks. The agreement was "no voice unless the site's
  owner allows it"; this builds the "no" and leaves the allowing
  (point 13) until a bot wants it. No bot uses sound today.
- **D13. Listening needs no microphone, and no message.** A page that
  has a voice connection is sent what is in earshot. A page that
  sends on it is speaking. When to open it, and when to ask for the
  microphone, are the page's (point 8).
- **D14. Muting one person is the page's own business** in this
  version: it is sent the voice and does not play it (point 9).
  Nothing new for a site's owner either (point 15).

**How it would be tested**

- **D15.** The server's side in Python alone, with made-up bytes for
  sound: tickets, earshot and its edge, the four nearest, the limits,
  a watcher and a bot refused. The server never opens the sound, so
  nothing about it needs a codec. In a browser: two headless
  Chromiums with a made-up microphone, one hearing the other, which
  the third trial page showed can be done (19 December 2026).

## What to try first

Before any design, since each of these could change it. The first
could overturn the choice of WebSockets.

**The pages for the first three exist** (19 December 2026), written by
Claude at Giles's word: a throwaway repository,
`gpjt/wwwad-voice-trials`, which is no part of any site, with a
small server that serves the pages and passes sound between browsers
unopened. Its `README.md` says how each is run. They have been run in
headless Chromium only, which shows that they work and nothing about
the questions. One thing seen on the way, in headless Chromium and not
looked into: the browser's Opus encoder handed over its 20 ms frames
two at a time, about every 40 ms, at 20 kbit/s for a tune. (Two
real browsers handed them over one at a time: "What the trials
found".)

Giles ran them on 19 December 2026, on a desktop, a laptop and an
Android phone, from the deployed machine. "Where the trials stand",
below, says which of these four are answered.

1. **Echo.** A throwaway page that plays a known sound through Web
   Audio while the microphone is open, and shows how much of that
   sound the microphone hands back, with echo cancelling on and off.
   Tried on a laptop's speakers and on a phone's, in each browser
   that matters.
2. **An iPhone with the microphone on**: what happens to the sound it
   plays, with and without a headset.
3. **A poor connection**: speech sent over a WebSocket through a
   throttled or mobile connection, to hear how bad the stalls are.
4. **The measurements again on the deployed machine**, to replace the
   guess that its core is 2 to 4 times slower.

## What the trials found

Kept as each result comes in. Every figure is from the trial pages'
own reports, pasted by Giles; decibels are below full scale at the
microphone as the page is handed it, so a lower figure is quieter.

### Echo, desktop Chrome on Linux, loudspeakers (19 December 2026)

Chrome 158, on Giles's desktop, the page served from a throwaway name
behind nginx. One run, with the first version of the page.

**The microphone was a Shure MV6 Gen 2** (Giles), a dynamic cardioid
USB microphone that processes the sound itself before the computer
has it: an automatic level, a noise remover, a pop filter, a
high-pass filter and an equaliser (looked up: Shure's announcement
and retailers' listings, 19 December 2026). Which of those were on is
not known. It matters in three ways, none measured:

- It is not what most visitors have. A laptop's or a phone's own
  microphone sits beside its loudspeaker and has none of this.
- An echo canceller works by learning how the loudspeaker's sound
  reaches the microphone, and expects that not to change. A level
  that the microphone moves by itself, and a noise remover, both
  change it. So this microphone may make cancelling harder than a
  plain one, and the 28 dB was got in spite of that if they were on.
- The same automatic level could account for some of what was put
  down to the browser's automatic gain below.

The played sound, as the microphone handed it back, once settled
(after the first 1.5 s) and, in brackets, in the first 1.5 s:

| Microphone asked for | Web Audio, straight out | An `<audio>` element | A loop of WebRTC |
|---|---|---|---|
| Everything off | -24.4 (-20.8) | -24.5 (-24.9) | -25.4 (-23.7) |
| Echo cancelling only | -52.6 (-37.7) | -62.1 (-66.9) | -66.2 (-65.9) |
| Echo cancelling, noise suppression and automatic gain | -34.1 (-32.8) | -47.8 (-56.8) | -60.0 (-53.1) |

The room with nothing playing measured -52 to -62, and -76 once with
noise suppression on.

- **Chrome's echo canceller does cover sound that a page plays through
  Web Audio** (measured). With echo cancelling alone, the sound came
  back 28 dB quieter once settled, which is at the level of the quiet
  room. That is the worry under "How the sound travels" answered for
  this browser on this machine: it needs no WebRTC to have its echo
  cancelled.
- **It takes a second or more to settle** (measured): 17 dB in the
  first 1.5 s, 28 dB after. The start of the first voice a visitor
  hears after turning the microphone on may come back as echo.
- **With all three on, far more was left**: 10 dB less than with
  everything off, where echo cancelling alone gave 28. Not explained.
  Automatic gain is the likely cause (it would turn up what the
  canceller leaves), and that is a guess. One run.
- **What this run cannot say:** whether the other two ways of playing
  are cancelled better. They were measured second and third with the
  microphone left open, so the canceller had already settled on the
  first. The page was changed the same day to open the microphone
  afresh for each measurement, and to try noise suppression and
  automatic gain each alone with echo cancelling.
- **Not measured by this trial at all:** how the visitor's own voice
  sounds while someone else is speaking. A canceller that removes the
  echo may thin or cut the near voice with it.

### Echo, a laptop's own microphone and loudspeakers (19 December 2026)

Chrome 147 on Arch Linux, on Giles's ThinkPad X1 Carbon Gen 12, with
its built-in microphone and loudspeakers: the ordinary case that the
desktop run was not. One run, with the second version of the page,
which opens the microphone afresh for each of the fifteen
measurements, so each starts with a canceller that has heard nothing.

Once settled (after the first 1.5 s of the sound):

| Microphone asked for | The room, nothing playing | Web Audio, straight out | An `<audio>` element | A loop of WebRTC |
|---|---|---|---|---|
| Everything off | -48 | -36.3 | -36.3 | -36.4 |
| Echo cancelling only | -49 | -51.9 | -53.3 | -53.7 |
| Echo cancelling and noise suppression | -66 | -71.0 | -66.9 | -71.3 |
| Echo cancelling and automatic gain | -34 to -40 | -44.6 | -45.3 | -39.1 |
| All three | -51 | -56.6 | -55.8 | -57.6 |

In the first 1.5 s: with everything off, -32 to -38; with echo
cancelling only, -51 to -54; with noise suppression added, -55 to
-57; with all three, -58.5 by Web Audio, -38.3 by the element and
-43.1 by the loop.

- **With echo cancelling on, the played sound came back no louder
  than the room with nothing playing, by every way of playing it**
  (measured): in every row but the first, the level while playing is
  at or below the level of the quiet before it. The loudspeakers put
  the sound 12 dB above the room's noise at the microphone with
  everything off, so 12 dB is all there was to remove before reaching
  that noise; with noise suppression lowering it, the sound was 30 to
  35 dB down.
- **No way of playing is cancelled better than another** (measured:
  the three columns agree to within a few dB in every row but one).
  What looked like a difference in the desktop run was the order they
  were measured in. A page that plays voices through Web Audio needs
  no detour through WebRTC to have them cancelled, in Chrome on
  Linux.
- **The start sometimes gets through.** With all three on, the first
  1.5 s by the element came back at -38.3, which is as loud as with
  no cancelling at all, and by the loop at -43.1; by Web Audio, in
  the same setting, it did not. The desktop run had the same by Web
  Audio with echo cancelling alone. So it is not a property of the
  way of playing: a canceller that has heard nothing yet sometimes
  takes a second to catch on. It bears on how a page should use the
  microphone: opened once and kept open while voice is on, with the
  gate deciding what is sent, and not opened afresh for each thing
  said.
- **Automatic gain does not leave more echo; it turns everything
  up.** The room's own noise rose by 10 to 15 dB with it on, and the
  sound while playing was still below that. Claude's guess after the
  desktop run, that it turns up what the canceller leaves, is not
  borne out here. The page's own summary misleads on this row: it
  compares each row with "everything off", which is fair only while
  the gain is the same.
- **The desktop's poor figure with all three on (-34.1 by Web Audio)
  did not happen here** (-56.6). Whether that was the Shure
  microphone's own processing, the order of measuring, or chance is
  not known; the desktop has not been run with the second version.

### Echo, the desktop again, with the second version (19 December 2026)

The same machine, browser and Shure microphone as the first run; the
microphone opened afresh for each measurement.

Once settled, and in brackets the first 1.5 s:

| Microphone asked for | Web Audio, straight out | An `<audio>` element | A loop of WebRTC |
|---|---|---|---|
| Everything off | -23.2 (-21.3) | -24.9 (-25.4) | -25.3 (-24.8) |
| Echo cancelling only | -64.1 (-43.1) | -64.5 (-64.8) | -63.8 (-64.2) |
| Echo cancelling and noise suppression | -81.7 (-46.5) | **-34.9** (-50.6) | -80.6 (-53.4) |
| Echo cancelling and automatic gain | -50.1 (-29.0) | -49.4 (-48.0) | -49.9 (-48.9) |
| All three | -65.9 (-28.7) | -66.7 (-40.0) | -60.9 (-25.1) |

The room with nothing playing: -44 to -68 with everything off, -73
with echo cancelling, down to -86 with noise suppression.

- **Settled, the sound came back about 40 dB quieter by every way of
  playing**, in fourteen of the fifteen measurements. The poor figure
  of the first run with all three on (-34.1 by Web Audio) did not
  come again (-65.9).
- **One measurement did not settle**: the element with noise
  suppression, -34.9 after the first 1.5 s, having been -50.6 in
  them. The quiet before it was -50 where its neighbours had -79 and
  -86, so something else in the room was probably making a noise
  through that measurement. The page could not tell echo from any
  other sound. That, and the -34.1 of the first run, are two
  measurements in thirty on this machine that stayed loud, and
  neither is explained.
- **The start got through by Web Audio every time**: its first 1.5 s
  were 18 to 37 dB louder than what followed in all four rows with
  echo cancelling, and as loud as with no cancelling in two of them.
  By the other two ways it got through in the last row and hardly in
  the others. Web Audio is also the first measured in each row, and
  on the laptop it was the one that did not let the start through,
  so this does not yet say that Web Audio is slower to be cancelled.
- **What matters for the design is not settled by either version of
  the page**: both open the microphone afresh for every measurement,
  and a site would open it once. If only the very first sound after
  the microphone opens gets through, it hardly matters. If the start
  of every new voice after a silence gets through, every listener
  would hear the first second of what they said come back. The page
  was given a second trial for this the same day: one microphone
  left open, bursts of sound with quiet of 1 to 15 s between them,
  and a measure of whether what the microphone heard rose and fell
  with the sound, to tell echo from other noise. Not yet run by a
  person.

### Echo in bursts, the microphone left open: desktop and laptop, twice each (19 December 2026)

The second trial on the echo page: one microphone opened and left
open, the sound in bursts of 3 s with 2, 1, 2, 4, 8 and 15 s of quiet
before them. The same two machines; Giles out of the room with the
door shut for each run. Three settings a run: all three on, played
through the loop of WebRTC and then through Web Audio; echo cancelling
alone, through Web Audio.

**The desktop** (the Shure microphone). The first burst, and then the
quietest and loudest of the five after it, as the first 0.5 s / the
next 1 s / the rest:

| | Run | First burst | The five after it |
|---|---|---|---|
| All three, the loop | 1 | -49.0 / -43.2 / -68.0 | first 0.5 s from -69.0 to -59.2 |
| | 2 | -48.9 / -42.4 / -69.8 | from -74.8 to -70.7 |
| All three, Web Audio | 1 | -49.1 / -42.8 / -68.0 | from -70.4 to -63.8 |
| | 2 | -49.1 / -39.8 / -68.0 | from -73.0 to -69.6 |
| Echo cancelling alone, Web Audio | 1 | -62.3 / -51.7 / -65.5 | from -70.4 to -65.5 |
| | 2 | -62.6 / -53.2 / -66.2 | from -70.7 to -67.4 |

The room between bursts read -58 to -73.

**The laptop.** No burst stood out, the first included. With all
three on the room read about -50 between bursts and the microphone
-50 to -68 during them; with echo cancelling alone, -49 between and
-50 to -58 during.

- **Only the first sound after the microphone opens gets through**
  (measured, on the desktop, six times in six): for about a second
  and a half, and then not again, however long the quiet before a
  burst, up to the 15 s tried. This is the answer the trial was made
  for. A page that opens the microphone once and keeps it open does
  not send the start of each new voice back.
- **And what gets through is itself 20 to 30 dB down**: -40 to -43
  with all three on, -52 with echo cancelling alone, where the sound
  uncancelled was -23 to -25 on this machine.
- **It is not Web Audio that is slow** (measured): the loop of
  WebRTC, measured first this time, let the first burst through
  exactly as Web Audio did. The earlier doubt is gone.
- **On the laptop nothing got through at all** that could be told
  from the room.
- **While the sound plays, the microphone goes quieter than the quiet
  room** (measured, both machines: every level during a burst after
  the first is at or below the level between bursts). The canceller
  is not only taking the sound out; it is turning the microphone
  down while there is something to cancel. "Follows" read 0.00 for
  the third burst in most runs, which is the same thing seen another
  way: that stretch of the sound has a long pause in it, and the
  microphone came back up in the pause. **What this does to someone
  speaking while another voice is playing is not measured**, and is
  the thing most worth listening for now.
- **"Follows" never read above 0.45**, and that only for the first
  burst on the desktop. It was made to tell echo from other noise;
  in these runs there was little echo to find. What it reads for a
  plain echo in a real room was not tried, and the page now ends
  with a burst that has nothing cancelled, which will show it.
- **Found in the page on the way:** a second run's report was added
  to the first's (Giles saw it); and the made-up voice went over full
  scale at its peaks and was clipped. Both mended the same day. The
  sound is 3 dB quieter from then on, so levels before and after are
  not quite comparable.

### A phone: a Samsung Galaxy Z Fold 6, in Brave (19 December 2026)

Giles's phone, open, lying on a table, its own loudspeakers, no
headset. Brave gives its version as Chrome 159. The microphone had
first to be allowed to Brave in Android's settings: until then every
page was refused without a question.

**By ear, the phone page.** Opening the microphone made a gap in the
page's sound of about a quarter of a second, "then it came back as
before" (Giles). Closing it, another short gap and no other
difference. The sound was not turned down, thinned or moved to the
earpiece. The page's output latency went from 0 to 23 ms as the
microphone opened, so the phone did change how it plays sound, with
nothing to hear for it. A second after opening, with the babble
playing and nobody speaking, the page was handed complete silence
from the microphone; when Giles said "testing 123" over the babble,
the level went to the top.

**Measured, the bursts trial**, one run. With nothing cancelled, the
quiet room read -60 and the sound -36 to -42, and "follows" read 0.77
and 0.66: the first time that measure has been seen on a plain echo
in a real room, and it reads as it was meant to.

With echo cancelling on, in all three settings alike:

- **While the sound played, the microphone gave complete silence**
  (-117, which is the page's figure for nothing at all), from half a
  second into each burst to its end. Not a quieter echo: nothing.
- **The first half second of a burst** read between -40 and silence.
  That is no louder than the room read between bursts, so it is the
  room before the microphone shuts and not the sound coming back
  ("follows" 0.30 at most).
- **Between bursts** the room read -38 with all three on and -45 with
  echo cancelling alone, against -60 with nothing on: the phone turns
  a quiet room up by 15 to 22 dB.
- **For about the first nine seconds after the microphone opened**,
  the page was handed silence throughout, between bursts as well as
  in them. Whether a voice gets through in those seconds is not
  known.
- Asking for echo cancelling alone gave the same as asking for all
  three, so the phone is probably doing all of this itself whatever
  the page asks for (a guess).

What follows:

- **Echo is not a problem on this phone.** Nothing that a page plays
  comes back from it.
- **It gets there by shutting the microphone while its loudspeaker is
  sounding**, and opening it for a voice. Giles's voice did open it.
  How well, the trial cannot say: whether the start of a word is
  lost, and how he sounds to others while they are speaking. That is
  the same question as the desktops left, and sharper.
- **For the gate** ("Sending nothing while silent"): with the phone's
  automatic gain, a quiet room reads -38. A threshold fixed at a
  level would stay open on that. It has to follow the background, or
  the page asks for no automatic gain.
- **Brave did not get in the way**: the readings were plainly real.

### The phone's microphone, heard while a voice played beside it (19 December 2026)

The question the echo runs left. The phone (the Fold 6, in Brave, on
the desk beside the desktop) sent its microphone through the trial
server; the desktop sent it the babble to play, kept what came back
without playing it, and played it afterwards. Giles counted aloud at
the phone over the babble, and again in the quiet.

What Giles heard, played back: "my own voice, no other sound over
it. It was all pretty clear." Nothing dropped. "Sound quality was not
bad, at least phone call quality or better." A slight click before he
began to speak, which may have been the room.

- **Speaking over another voice works on this phone** (heard, once,
  by one person): the microphone that goes silent while the
  loudspeaker sounds opens for a voice without losing the start of a
  word, and none of the babble comes through with it.
- **The whole path worked between two real devices for the first
  time**: a phone's microphone, the browser's Opus encoder at
  24 kbit/s, the server behind nginx, the decoder in another browser.
  Until now only headless Chromium had done it.
- **24 kbit/s is enough** for a voice, by this one hearing.
- Not tried this way: the laptop and the desktop as the one whose
  microphone is heard; two people speaking at once to each other,
  which is a harder case than a voice over a babble.

### The connection, a baseline: the phone on wifi to the desktop (19 December 2026)

The desktop's figures from the run above, which is also the first
measurement of sound over a real connection: the phone on the house's
wifi, the desktop, and the server behind nginx on the deployed
machine.

- **From the phone, 2,143 packets** (about 43 s): each arrived a
  median 3 ms later than the quickest, 6 ms at the 95th in a hundred,
  8 ms at the 99th, 52 ms at worst, once. The longest wait between
  two was 46 ms. **None would have been too late to play 60 ms
  behind**, the shortest tried; played 120 ms behind, the sound never
  ran dry and nothing was thrown away.
- **From the desktop, as the server saw it**: a packet every 21 ms,
  23 ms at the 99th, 27 ms the longest. No gap over 100 ms.
- **Both real browsers hand over one 20 ms frame at a time.** Headless
  Chromium had handed them over in pairs every 40 ms; that was the
  test browser and not Opus.
- **The desktop's babble came to 60 bytes a packet**, 1,078 packets
  in 65,015 bytes: 24 kbit/s as the page counts it.
- What Chrome says of a desktop's connection ("4g, 10 Mbit/s, 100 ms")
  is a figure it gives everybody, and means nothing.

This is the good case. The poor one, mobile data with a middling
signal, is what the trial is for.

### The connection on mobile data: two bars of 5G (19 December 2026)

The same phone with its wifi off, "two bars of 5G" (Giles), and the
desktop on its wire. Sound as Opus at 24 kbit/s, a packet every
20 ms, over the WebSocket through nginx. "Late" is against the
quickest packet of the run.

| | Packets | Median | 95th | 99th | Worst | Longest wait | Too late at 60 / 120 / 200 ms behind |
|---|---|---|---|---|---|---|---|
| Timing only, to the phone, wifi (30 s) | 750 | 2 | 4 | 9 | 29 | 65 | 0 / 0 / 0 |
| Timing only, to the phone, 5G (30 s) | 750 | 2 | 5 | 14 | 37 | 76 | 0 / 0 / 0 |
| The tune, to the phone, 5G (64 s) | 3,201 | 3 | 7 | 11 | 123 | 142 | 4 / 1 / 0 |
| The tune, from the phone, 5G (66 s) | 3,316 | 4 | 18 | 54 | 192 | 206 | 16 / 5 / 0 |
| A voice, from the phone, wifi (43 s, above) | 2,143 | 3 | 6 | 8 | 52 | 46 | 0 / 0 / 0 |

All in milliseconds. The timing packets come every 40 ms, so a wait
of 65 is one of 25 more than usual.

What Giles heard, playing 120 ms behind: to the phone, "clear, no
gaps or stutters"; from the phone, "all clear apart from one brief
glitch". The player ran dry once in that run and not at all in the
other, so the page's count and his ear agree.

- **A WebSocket carried a voice over this mobile connection well**
  (measured and heard): one glitch in two minutes of sound, both
  ways together.
- **The stalls are short and rare**: one of 142 ms on the way to the
  phone, one of 206 ms on the way from it, each followed by the
  waiting packets in a bunch. Nothing over 500 ms. The one from the
  phone was seen by the server as it arrived (a gap of 206.1 ms), so
  it happened between the phone and the server.
- **Sending from a phone on mobile data is rougher than receiving on
  it** (measured, one run each): in most stretches of five seconds
  the server saw gaps of 65 to 70 ms in the phone's packets, where
  on wifi the same phone gave nothing like it. So it is the mobile
  connection's way up, and not the phone's encoder.
- **How far behind to play:** 60 ms is too little for a talker on
  mobile data, whose ordinary lateness came to 58 ms. 120 ms covered
  everything but the one stall each way. 200 ms would have covered
  those too. A fixed figure is the wrong shape: the page should begin
  near 120 ms, play further behind for a while after running dry, and
  come back. (What the page's player does after running dry was not
  looked at here, and is not a design.)
- **Nothing here asks for a change to the draft**: sound on a
  WebSocket stands (D3), and so does the page throwing away what is
  too late (D9).
- **This was not a poor connection.** Not tried: one bar, 4G or
  worse, a phone on the move, a listener so slow that the server's
  queue for them fills. The stalls that would break this are the
  ones of half a second and more, and none was seen.
- The phone's 3,316 packets came to 191,946 bytes, 58 bytes each:
  23 kbit/s with the page's own eleven bytes of heading on each.

### An iPhone, Safari: what it has, and nothing more yet (19 December 2026)

A borrowed iPhone, for a minute. The phone page's first lines, and three
seconds of its sound played with the microphone never opened:

- Safari gives its version as 27.2.1, and **has `AudioEncoder`,
  `AudioDecoder`, `AudioWorklet` and `navigator.audioSession`**
  (the page's own report). That the encoder is there is not yet that
  it takes Opus as the page asks for it: sending the tune from that
  phone on the connection page would show it.
- The page's sound began with the audio session at "auto". Whether it
  was heard was not said.
- **Not tried**: the microphone on, which is the whole of what the
  phone page is for; the bursts of echo; sound sent from it and to it.

Nothing an iPhone could show changes the server's side, which passes
on bytes it never opens. It could change the page: another encoder if
Safari's will not do, and the audio session set by the page if
opening the microphone turns the sound down or sends it to the
earpiece.

### Where the trials stand (19 December 2026)

Of the four things under "What to try first":

1. **Echo: settled for Chrome on Linux (two machines) and for one
   Android phone.** Sound that a page plays through Web Audio does
   not come back. With the microphone kept open, the desktop lets
   through part of the first second or so after it opens, and nothing
   after; the laptop and the phone, nothing. WebSockets and Web Audio
   stand, as far as echo goes.
2. **An iPhone with the microphone on: not tried.** It has the
   encoder and the decoder (above).
3. **A poor connection: tried on a fair one.** Two bars of 5G carried
   a voice over a WebSocket with one glitch in two minutes. Nothing
   worse has been tried.
4. **The measurements on the deployed machine: not done.**

What they give the page's design, none of it decided:

- The microphone is opened once when voice is turned on and kept
  open; the gate decides what is sent, and its threshold follows the
  background, since a phone's automatic gain brings a quiet room up
  to -38.
- Opening and closing the microphone each cost the page's own sound
  a gap of a quarter of a second on the Android phone, and nothing
  else.
- Sound is played about 120 ms behind to begin with, and further
  behind for a while after it runs dry.
- 24 kbit/s is enough for a voice (one hearing).

What they give the server's side: nothing to change. D2, D3 and D9
of the draft were the ones a trial might have moved.

**To do when voice is live: take the trial pages down** from the
machine they are served from, and drop `gpjt/wwwad-voice-trials`.
They are kept until then (Giles, 19 December 2026), because the
iPhone and the other things below still need them.
Later that day, with voice deployed in Amagasa Street and being
tuned: the trial site is still up, and Giles asked to be **reminded
to remove it once the street's voice chat is sorted**. Whoever is
working with him then: remind him.
**Done on 21 December 2026**, with voice working in the street and
in Nerathis: Giles stopped the trial server and took away what
served it on the deployed machine and in front of it. The
repository `gpjt/wwwad-voice-trials` was kept on GitHub as a record
of the trial, and is orphaned: served from nowhere, with no local
copy, depended on by nothing.

Still to hear or try: a voice over another voice on the laptop and
the desktop (every device turns its microphone down, or off, while
sound is playing; on the phone, where it goes off altogether, a
voice still came through clear and whole); two people speaking to
each other at once; an iPhone; Safari on a Mac, Firefox, Windows; a
connection that is really poor; PythonAnywhere.

## Appendix: the measuring scripts

Kept here because this repository holds no code, and they would
otherwise be lost. They are throwaway, and are not the beginning of
anything.

To run them, in an empty folder holding the three files:

```
uv venv venv
uv pip install --python venv/bin/python av numpy "websockets>=15,<17"
taskset -c 0 venv/bin/python mixbench.py
taskset -c 2-7 venv/bin/python relay_load.py 0
```

The last line keeps the load on CPUs 2 to 7 and tells the script to
pin the server to CPU 0. `mixbench.py` takes about a minute and
`relay_load.py` about fifty seconds.

`mixbench.py`:

```python
# What would a server-side voice mixer cost? Decode the speakers, mix one stream per listener, encode each mix.
# Opus through PyAV's bundled libopus; 48 kHz mono, 20 ms frames, 24 kbit/s, "voip" mode. Signals are synthetic speech-like sound.
import sys, time
import numpy as np, av

RATE, FRAME = 48000, 960

def speechlike(seconds, seed):
    rng = np.random.default_rng(seed)
    n = int(seconds * RATE); t = np.arange(n) / RATE
    f0 = 110 + 15 * seed + 40 * np.sin(2 * np.pi * 0.7 * t + seed) + 10 * np.sin(2 * np.pi * 3.1 * t)   # a wandering pitch
    phase = 2 * np.pi * np.cumsum(f0) / RATE
    sig = np.zeros(n)
    for k in range(1, 36):                                                                                   # harmonics shaped by three formants
        fk = k * f0.mean()
        amp = sum(1 / (1 + ((fk - fc) / bw) ** 2) for fc, bw in [(700, 130), (1220, 150), (2600, 200)]) / k ** 0.5
        sig += amp * np.sin(k * phase)
    env = (0.5 * (1 + np.sin(2 * np.pi * 4 * t + seed))) ** 2                                               # syllables
    sig = sig * env + 0.01 * rng.standard_normal(n)
    return (sig / np.abs(sig).max() * 0.5 * 32767).astype(np.int16)

def encoder(complexity):
    c = av.CodecContext.create('libopus', 'w')
    c.sample_rate = RATE; c.layout = 'mono'; c.format = 's16'; c.bit_rate = 24000
    c.options = {'application': 'voip', 'frame_duration': '20', 'vbr': 'on', 'compression_level': str(complexity)}
    c.open()
    return c

def decoder(like):
    d = av.CodecContext.create('libopus', 'r')
    d.sample_rate = RATE; d.layout = 'mono'
    if like.extradata: d.extradata = like.extradata
    d.open()
    return d

def frame(pcm, pts):
    f = av.AudioFrame.from_ndarray(pcm.reshape(1, -1), format='s16', layout='mono')
    f.sample_rate = RATE; f.pts = pts
    return f

SECONDS = 20
TICKS = SECONDS * 50

# 1. One stream on its own.
pcm = speechlike(SECONDS, 1)
for cx in (10, 5, 0):
    enc = encoder(cx); pkts = []; t0 = time.perf_counter()
    for i in range(TICKS):
        pkts += enc.encode(frame(pcm[i * FRAME:(i + 1) * FRAME], i * FRAME))
    dt = time.perf_counter() - t0
    size = sum(p.size for p in pkts)
    print(f'encode, complexity {cx:2d}: {dt / TICKS * 1e6:6.0f} us a frame = {dt / SECONDS * 100:5.2f}% of a core for one stream; {size * 8 / SECONDS / 1000:.1f} kbit/s, {len(pkts)} packets')
    if cx == 10: keep, kept_enc = pkts, enc
dec = decoder(kept_enc); t0 = time.perf_counter(); got = 0
for p in keep:
    for f in dec.decode(p): got += f.samples
dt = time.perf_counter() - t0
print(f'decode               : {dt / len(keep) * 1e6:6.0f} us a frame = {dt / SECONDS * 100:5.2f}% of a core for one stream ({got / RATE:.1f} s of sound out)')

# 2. A whole mixer: S people talking, N listeners, every listener's mix different (a gain for each speaker by distance).
def mixer(N, S, cx):
    spk = [speechlike(SECONDS, 10 + s) for s in range(S)]
    spk_pk = []
    for s in range(S):
        e = encoder(10); ps = []
        for i in range(TICKS): ps += e.encode(frame(spk[s][i * FRAME:(i + 1) * FRAME], i * FRAME))
        spk_pk.append((ps, e))
    decs = [decoder(e) for _, e in spk_pk]
    encs = [encoder(cx) for _ in range(N)]
    gains = (np.random.default_rng(7).uniform(0.05, 1.0, size=(N, S)) / S).astype(np.float32)   # over S, so that the sum does not clip
    td = tm = te = 0.0; out_bytes = 0
    ticks = min(TICKS, len(spk_pk[0][0])) - 5
    for i in range(ticks):
        a = time.perf_counter()
        frames = np.zeros((S, FRAME), dtype=np.float32)
        for s in range(S):
            for f in decs[s].decode(spk_pk[s][0][i]):
                x = f.to_ndarray().reshape(-1)[:FRAME]
                frames[s, :len(x)] = x
        b = time.perf_counter()
        mixes = np.clip(gains @ frames, -32768, 32767).astype(np.int16)      # N listeners at once
        c = time.perf_counter()
        for n in range(N):
            for p in encs[n].encode(frame(mixes[n], i * FRAME)): out_bytes += p.size
        d = time.perf_counter()
        td += b - a; tm += c - b; te += d - c
    per = (td + tm + te) / ticks
    print(f'mixer, {N:3d} listeners, {S} talking, complexity {cx:2d}: {per * 1000:6.2f} ms of work every 20 ms = {per / 0.020 * 100:5.1f}% of a core '
          f'(decode {td / ticks * 1000:.2f}, mix {tm / ticks * 1000:.2f}, encode {te / ticks * 1000:.2f} ms); out {out_bytes * 8 / (ticks * 0.02) / N / 1000:.1f} kbit/s a listener')

for N, S, cx in [(30, 3, 10), (30, 3, 5), (150, 5, 10), (150, 5, 5)]:
    mixer(N, S, cx)
```

`relay_server.py`:

```python
# The alternative to mixing: the server forwards each speaker's packets, untouched, to everyone else. As core does for moves, with broadcast().
import asyncio, sys, time
from websockets.asyncio.server import broadcast, serve

conns = set()

async def handler(ws):
    conns.add(ws)
    try:
        async for msg in ws:
            if isinstance(msg, str):                       # the load generator asking how much CPU time this process has used
                await ws.send(repr(time.process_time()))
                continue
            broadcast([c for c in conns if c is not ws], msg)
    finally:
        conns.discard(ws)

async def main(port, comp):
    async with serve(handler, '127.0.0.1', port, compression=None if comp == 'none' else 'deflate'):
        await asyncio.Future()

asyncio.run(main(int(sys.argv[1]), sys.argv[2]))
```

`relay_load.py`:

```python
# N connections, S of them sending a 120-byte packet every 40 ms (24 kbit/s of sound, two 20 ms frames a packet), in real time.
import asyncio, os, statistics, struct, subprocess, sys, time
from websockets.asyncio.client import connect

async def run(N, S, comp, port, cpu_pin, D=10.0):
    server = subprocess.Popen(['taskset', '-c', str(cpu_pin), sys.executable, 'relay_server.py', str(port), comp])
    try:
        await asyncio.sleep(1.0)
        kw = {} if comp == 'deflate' else {'compression': None}
        conns = [await connect(f'ws://127.0.0.1:{port}', **kw) for _ in range(N)]
        lat = []; replies = asyncio.Queue()
        async def reader(ws):
            async for m in ws:
                if isinstance(m, str): replies.put_nowait(float(m))
                else: lat.append(time.perf_counter() - struct.unpack_from('d', m)[0])
        readers = [asyncio.create_task(reader(ws)) for ws in conns]
        async def cpu():
            await conns[-1].send('cpu'); return await replies.get()
        await asyncio.sleep(0.5)
        c0 = await cpu(); start = time.perf_counter(); sent = 0
        async def speaker(ws, offset):
            nonlocal sent
            k = 0
            while True:
                due = start + offset + k * 0.040
                if due - start >= D: return
                await asyncio.sleep(max(0, due - time.perf_counter()))
                await ws.send(struct.pack('d', time.perf_counter()) + os.urandom(112))
                sent += 1; k += 1
        await asyncio.gather(*[speaker(conns[s], s * 0.013) for s in range(S)])
        await asyncio.sleep(0.5)
        c1 = await cpu()
        lat.sort()
        print(f'relay, {N:3d} people, {S} talking, compression {comp:7s}: server {100 * (c1 - c0) / D:5.2f}% of a core; {sent} packets in, {len(lat)} out '
              f'(expected {sent * (N - 1)}), {len(lat) / D:.0f} a second; {1e6 * (c1 - c0) / max(1, len(lat)):.1f} us of server CPU a packet out; '
              f'delay median {1000 * statistics.median(lat):.2f} ms, 99th percentile {1000 * lat[int(len(lat) * 0.99)]:.2f} ms')
        for r in readers: r.cancel()
        for ws in conns: await ws.close()
    finally:
        server.terminate(); server.wait()

async def main():
    pin = int(sys.argv[1])
    for i, (N, S, comp) in enumerate([(30, 3, 'none'), (150, 4, 'none'), (150, 12, 'none'), (30, 3, 'deflate')]):
        await run(N, S, comp, 8911 + i, pin)

asyncio.run(main())
```
