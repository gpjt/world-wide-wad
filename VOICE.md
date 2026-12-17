# Voice chat: findings and discussion before any design

Notes from 17 December 2026, the day voice went from "Someday, maybe"
to milestone 8 (`DESIGN.md`, "Milestones"). **Nothing here is built,
and nothing here is a design.** This file records Giles's sketch, what
Claude measured, looked up and reasoned about it that day, and what
the two agreed, so that whoever designs milestone 8 starts from the
evidence and not from a memory of it.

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

**What "would want proximity settled first" meant.** The design
note's entry for voice under "Someday, maybe" said that from 15
December 2026. Giles had asked that day for voice to be listed there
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

## What to try first

Before any design, since each of these could change it. The first
could overturn the choice of WebSockets.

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
