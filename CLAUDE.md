# World-wide WAD

A cheap-and-cheerful metaverse. Each world is an ordinary web page that
renders its own walkable 3D scene; a shared protocol lets visitors see each
other and chat; portals between worlds are plain links.

Read `DESIGN.md` before changing anything, here or in any of the
project's repositories. It records what has been decided, what is
deliberately out of scope, and what is still open.

## State of the repo

This repository began the project and held all of it until December
2026. **No code is here any more.** Each site and each shared library has
a repository of its own (decision 24 in the design note), and this one is
the project's history and road map, and nothing else (Giles, 14 December
2026). Nothing about deploying belongs here: that is in core for anyone,
and in each site for itself. What describes only Giles's own machine is
his to keep and is in no repository.

Where things are, each beside this one under `~/Dev`:

- `wwwad-core` (`gpjt/wwwad-core`): the presence and chat server, in
  Python; the protocol and its client; the chat box, the visitors code
  and portal links; sign-in with Google; the sign-in guide. Also bots:
  how a site lets one in (`docs/BOTS.md`). Also voice chat, both the
  server's side and the page's (`docs/VOICE.md`). Also static files: a site's
  pictures, models and sounds, served beside its page
  (`docs/STATIC.md`, decision 30). Giles reads
  the server code: keep it plain and commented.
- `wwwad-walk` (`gpjt/wwwad-walk`): the walking library. No network, no
  three.js.
- `amagasa`, `palazzo`, `hainmoor`, `nerathis` (`gpjt/<name>`): the four
  sites, on ports 8765 to 8768 when run locally by `npm run serve` in
  each, and deployed at `<name>.gpjt.dev`. Each has its own `CLAUDE.md`,
  `docs/DESIGN.md` (the place, how it is built, what was checked) and
  `docs/DEPLOY.md`. Each pins core, and the three that walk pin
  `wwwad-walk`, by commit.
  **Amagasa Street is kept by a Claude Code session of its own since
  1 January 2027, and Ivo (`gpjt/ivo-bot`) with it** (the design
  note, "Who keeps what, to be made tidier"). Read both, change
  neither, unless Giles asks. The session that keeps this
  repository keeps core, the walking library, the two templates,
  the privacy page, the palace (with Flavio) and Nerathis.
  **Hainmoor is kept by another Claude Code session** (Giles, 22
  December 2026, when it had work of its own in hand there). It
  kept the Interstice too until 1 January 2027, when Giles
  forked it: the two sites have an agent each. Read it, do not
  change it, unless he asks.
- `tallowwick` (`gpjt/tallowwick`): a fifth site, a market town, built
  from the site template by Giles with another coding agent, Codex, on
  16 and 17 December 2026, and deployed at `tallowwick.gpjt.dev`. It
  has its own `AGENTS.md`, and that agent keeps it: Giles passes
  changes for it to Codex (17 December 2026). Read it, do not change
  it, unless he asks. It has voice since 22 December 2026, added by
  Codex from the site template's steps.
- `interstice` (`gpjt/interstice`): the Interstice, a sixth site and
  the hub (decision 31): a tower with a doorway to each of the other
  sites, so that a new site needs only one portal, to it, to be joined
  to all the rest. Built from the site template by Giles with a second
  Claude Code session from 17 December 2026, and deployed at
  `interstice.gpjt.dev`. That session keeps it and was still at work
  on it on 18 December: read it, do not change it, unless Giles asks.
  Run locally it uses port 8780, which is the site template's too.
- `vaporum` (`gpjt/vaporum`): Vaporum Base, a seventh site: a holiday
  on the Moon in the year 2000, as imagined in 1979. Begun from the
  site template by Giles with Codex on 23 December 2026, and still
  being built on 26 December: a district to walk (arrivals, a
  promenade, a garden, a lounge up a tower, and the lunar surface by
  an airlock whose doors do not yet open and shut), with sounds of
  its own and voice. Codex's, like Tallowwick: read it, do not change
  it, unless Giles asks. Its `docs/VAPORUM-BRIEF.md` is what it is to
  be and its `docs/DESIGN.md` what is built. It pinned core `39b4d7e`
  and `wwwad-walk` `ebac33f` until 30 December 2026, and the newest
  of both since (below). Its one portal leads to the Interstice,
  which had no doorway to it then (read in both on 26 December 2026),
  and it was not deployed then: it ran only on Giles's own machine
  (Giles, that day). **It is deployed since, at `vaporum.gpjt.dev`**
  (Giles, 30 December 2026): a friend of his visited it on 29
  December, and the two talked in its Artemis Lounge that night.
  The Interstice has a doorway to it (read in the Interstice's
  source on 30 December, as it stood on the 28th). Run locally it uses port 8780 too. It and Tallowwick have each written down what they
  would need of core for voices that walls, floors and vacuum change
  (`docs/VOICE-ACOUSTICS.md` in each, 25 and 26 December 2026).
  Both commented on a proposal for it, and it was **built in core on
  26 December 2026** (`ee5e0f0`, and its guide corrected at
  `a740d69` from the two agents' plans on paper): a site may give the voice code a
  function, `between`, saying what lies between two people (core's
  `docs/VOICE.md`, "What lies between two people"; what Giles
  settled is in the design note, "Milestones", "Done outside any
  milestone", "Voices muffled by walls and floors"). The site template is pinned to that core
  and tells a site's agent of it (`wwwad-site-template` `56a69c4`).
  Neither site uses it yet: each has a plan
  (`docs/VOICE-BETWEEN-PLAN.md`), and is to build it when Giles
  asks, from 28 December. Nobody has yet heard it.
- `bert-shortmeasure-bot` (`gpjt/bert-shortmeasure-bot`): Bert, the
  landlord of Tallowwick's tavern, made from the bot template by Giles
  with Codex on 17 December 2026. Codex's, like Tallowwick: read it,
  do not change it, unless Giles asks.
- `wwwad-site-template` and `wwwad-bot-template`
  (`gpjt/<name>`): what someone else starts a site or a bot from. Each
  keeps its instructions in `AGENTS.md`, for any coding agent.
- `wwwad.gpjt.dev` (`gpjt/wwwad.gpjt.dev`): the privacy page of
  the seven sites Giles runs, at `wwwad.gpjt.dev/privacy.html`
  (30 December 2026): a Markdown file and a small Flask app that
  serves it. **A change to what any site, bot or core keeps,
  logs or sends anywhere means a change to that page.** No part
  of core, and no site depends on it. Each site links to it by
  a "Privacy" link, last in the row of buttons at the foot of
  the page, for a watcher and for someone who has joined in
  alike (core `0ff39b7`, the site template `80ed4d2`; the
  street, the palace and Nerathis have it, deployed and tried by
  Giles on 31 December 2026, and the other four were moved by
  their keepers that day: he reports the link live on all
  seven). Put off to "Someday, maybe" in the design note: an
  email address kept only as a keyed hash, and each site
  carrying its own three.js and fonts. **What is next, in the
  order Giles set on 31 December 2026, heads the design note's
  "Open questions for Giles".**
- `wwwad-voice-trials` (`gpjt/wwwad-voice-trials`, on GitHub only):
  three throwaway pages and a small server, written on 19 December
  2026 to try voice on real devices before any design (echo, a
  phone's microphone, a poor connection). No part of core or of any
  site. **Orphaned since 21 December 2026**: the trials are done, it
  is served from nowhere, and there is no copy under `~/Dev`. Giles
  kept the repository as a record. Nothing depends on it and nobody
  keeps it; `VOICE.md` has what it found.

- `wwwad-avatar-trials` (`gpjt/wwwad-avatar-trials`): a throwaway
  page and four avatar files made by script, written on 27 December
  2026 to try avatars from files before any of it was built
  (milestone 9). It builds the page as one file for a phone to open.
  No part of core or of any site, and nothing depends on it; the
  design note has what it found. The reader in it, in JavaScript, was
  the trial's: the real one is core's. Giles served it from a web
  address for the readings and took that down on 28 December 2026:
  it is served from nowhere now, and the repository is kept as a
  record.

What is here:

- `DESIGN.md`: the project's decisions, by number, which the other
  repositories refer to; the milestones; "Tried by people"; "Someday,
  maybe"; the open questions. Many decisions name files as they were
  when everything was here (`client/`, `server/`, `walk/`,
  `scenes/<name>/`, `test/`, `docs/`): read those as the matching files
  in the repositories above. It was `docs/DESIGN.md` until 14 December
  2026.
- `VOICE.md`: voice chat, milestone 8, as it was worked out before
  it was decided and built (its first paragraph says where it stands
  now). Giles's
  sketch, what was measured and looked up on 17 December 2026, what
  was agreed, what has not been worked out, a draft of the server's
  side for Giles to answer (D1 to D15), and what the trial pages
  found on his devices on 19 December ("Where the trials stand" is
  the short of it). Read it before
  designing or building any of it. Its appendix lists the throwaway
  scripts the measurements were made with: listings in a note, not
  code that anything here runs.
- `README.md`: what the project is and where its repositories are.

Where the project stands: milestones 1 to 8 are done. Milestone 5 (a core
that others can build on) was called finished by Giles on 14 December
2026: core
and `wwwad-walk` exist, Nerathis was built on core, and the three
walking sites were brought over and deployed from their own repositories
(Hainmoor by 13 December 2026, the palace and the street on 14
December). As deployed on 14 December 2026, all four are built at the
commits that use the shared test tools, behind an nginx that includes
one file a site; nothing on the machine comes from this repository.
The three questions Giles set aside for its end were settled or put off
that day (decisions 25 and 26, and sign-in under "Someday, maybe").
Nobody but Giles has yet built a site on core. The bot was milestone 6,
14 to 15 December 2026, called finished by Giles: core lets bots in (decision 27) and has an
echo bot. The first real bot, Ivo (`gpjt/ivo-bot`), stands behind the
street's noodle counter and answers with a Claude model; Giles deployed
Ivo on 15 December 2026 and reports that Ivo works well. A site's
repository holds nothing about a bot (decision 29). Flavio
(`gpjt/flavio-bot`) walks a fixed round of the palace's terrace and
says stock lines, with no model. Milestone 7 is two template
repositories, both built by 16 December 2026: `wwwad-site-template` (a
courtyard in flat colours; Giles has run it locally and on
PythonAnywhere) and `wwwad-bot-template` (the echo bot, moved out of
core, which can also walk a round). Each keeps its instructions in
`AGENTS.md`, for any coding agent, with a `CLAUDE.md` that only imports
it. Giles tried the site template with another agent, Codex, on 16
and 17 December 2026: it built Tallowwick, which he deployed both
ways, and what it stumbled on was worked into the templates and core
on 17 December (the design note, milestone 7, has the list). The bot
template was tried the same way on 17 December 2026: Bert Shortmeasure
(`gpjt/bert-shortmeasure-bot`), the landlord of Tallowwick's tavern,
who answers with an OpenAI model and is deployed beside it. What Codex
reported (`TEMPLATE-NOTES.md` there) was worked into the bot template
on 18 December (milestone 7 has the list), and Giles called the
milestone finished that day, with the paths nobody has tried left on
record there. A site may handle bots as a kind, and must not know one
particular bot (decision 29, as Giles refined it that day). Found by
the site template's trial: a site had no way to serve a picture or a model beside its
page. Decision 30 settled how on 17 December 2026 (static files,
listed in `place.json`, served by the site's own server unless it is
told not to), and it was built and pushed that day in core
(`004041f`). The worked example, a picture in the site template's
doorway, is built and pushed there (`f65f04c`). Amagasa Street, the
first of Giles's four sites to do so, moved its portal pictures out of
its page the same day (`1c5a725`), and Giles deployed it that evening
with nginx serving them: the first trial of nginx serving a site's
files, in which every line core's guide gives for nginx did what was
expected (decision 30 has the account, Amagasa's `docs/DEPLOY.md` the
record). nginx's `proxy_buffering` was turned on for that machine the
same evening, and core's own file for nginx stopped turning it off
(`d974173`; the bot template is pinned to `7c75816`, which adds only
guidance about bots, and the site template to a later one, below).
Not yet tried: any
of it on PythonAnywhere. Amagasa Street then got a gate to Tallowwick,
which had one to the street already, and moved to the newer core with
it: built and deployed on 17 December 2026, by the ordinary update,
and Giles reports that the gate works and looks as it should, on a
phone and on a desktop. Coming back from Tallowwick puts a visitor
by that gate, since Codex changed Tallowwick's portal (Giles, 18
December 2026: done and working). The
other three sites moved their pictures the same way on 17 December
2026, as a batch, each to core `d974173`, and Giles deployed them on
18 December with nginx serving the pictures: he reports all three
right on a desktop and on a phone. All four of his sites now keep
their pictures beside their pages.
The Interstice (decision 31) is the hub, and the second trial of the
site template: it has doors to the other five sites. Each of Giles's
four has a portal back to it, built on 18 and 19 December 2026 and
pushed (`amagasa` `e1a1a5d`, `palazzo` `800b500`, `hainmoor` `499a7e6`,
`nerathis` `17c1ca3`), and deployed by Giles on 19 December. Only the street's is
a new gate, under the big screen. The others took the place of a
portal to another site, at Giles's word, so each of the four still
has three ways out:
Amagasa Street to the palace, Hainmoor and the Interstice;
the palace to the street, Nerathis and the Interstice;
Hainmoor to the street, Nerathis and the Interstice;
Nerathis to the palace, Hainmoor and the Interstice.
(Hainmoor's are different since it was made again by its own agent,
from 20 December 2026: the Interstice always, and each of the other
four sites as a dream that comes and goes by the clock, in the
barrow or where the fog parts. The palace and Tallowwick have no
way back to it, and that is meant: Giles, 22 December 2026, has it
that portals sometimes open on places with no way back. The street
and Nerathis, which do lead to the moor, had their pictures of it
remade that day.)
What went: the palace and Hainmoor's portals to each other, the street
and Nerathis's to each other, and the street's day-old gate to
Tallowwick. Those pairs are joined through the hub. Tallowwick's
one portal, which led to the street, leads to the Interstice instead
(Codex's change, its `9b9193b`, read there and on its public page),
so every site is one step from the hub. The Interstice's
four doors ask for the place by each portal back (`interstice-gate`
in Amagasa and Hainmoor, `interstice-door` in the palace and
Nerathis): its session made that change on 19 December (its
`fe7b403`, read there). Giles walked the round trips between the
deployed sites on 19 December 2026: all right on a desktop, and
spot-checked on a phone. The site template's portal leads to the
Interstice too, since 19 December (`504b740`; until then to Amagasa
Street), and
its README sends a builder to `gpjt/interstice` to ask for a doorway
back. Its notes on the template
(`TEMPLATE-NOTES.md` there) were worked into core, the walking library
and both templates on 18 December 2026 (milestone 7 has the list;
core `73d34c3`, `wwwad-walk` `787e097`; the site template has been
pinned to `wwwad-walk` `ebac33f` from 22 December, and to `a6aa1fd` since the 29th). Each template now has `CHANGES.md`, for the builder of an
earlier copy, and `TEMPLATE-NOTES.md`, which a site's or bot's agent
keeps for the templates' keeper. The four sites took that core and
walking library the same day, with nothing in it to deploy. To record
a new walking route: `RECORD=new`; `RECORD=1` is refused.
Shelved by Giles on 18 December 2026, as likely a non-issue: a
ceiling on how much the server may have on its way out at once
("Someday, maybe" in the design note).
Sign-in, found on 22 December 2026: a site's own list of allowed
emails is the only gate. Google's list of test users keeps nobody out
of an app that asks only for a name, an email and a profile, so
nobody need be listed there; the app stays in "Testing", unpublished,
by Giles's choice (decision 21, and core's `docs/SIGN-IN-SETUP.md`).
Milestone 8 was voice chat, **called done by Giles on 22 December
2026**, when the last of the six sites had it. He means to try it
with three people in the days after, and whatever comes of that is
a new milestone. Voices muffled by walls and floors, an idea from
Tallowwick's trial, was taken up on 26 December 2026 when Vaporum
Base wanted it too, and built in core that day (the `vaporum` entry
above; the design note has the account, under "Done outside any
milestone"). It changes what a
listening page plays and nothing on the server, and **it keeps
nothing private, which no site may say or suggest it does**. How
voice itself went: made a milestone by
Giles on 17 December 2026, and taken up by him on 19 December: the
server's side is to be built in core and the page's side in Amagasa
Street first, then a second site, then made shareable. The server's
side is decided (decision 32, Giles's answers to a draft of fifteen
points in `VOICE.md`) and was built in core on 19 December
(`83a40e3`: `voice.py` there; its `docs/PROTOCOL.md`, "Voice", and
`docs/VOICE.md`; `1b399b4` has core's client tell a page of voice
and ask for a connection). The page's side has a first cut in
Amagasa Street, built and pushed the same day (`9366a1b`:
`src/62-voice.js` there, and its `docs/DESIGN.md`, "Voice: a first
cut"), at first as two ugly buttons. Since 20 December it has
stereo, reverb, and controls designed point by point with Giles
(that site's `docs/DESIGN.md`, "The sound controls"; `amagasa`
`49898cf`): pictures for buttons, a loudspeaker switch for the
site's mix of its own sound and nearby voices, a menu of sliders
behind an arrow, and a microphone switch that is never turned on
from memory. Change how they behave only at his word. Tried by two
people on 20 December, a desktop and an iPhone, and working, after
one fault on the iPhone was cured (a far voice played at full: that
site's notes have it; `amagasa` `42c1b50` is where it stands).
**Next, as Giles set out that day**: he tests further and keeps a
list of faults; those are fixed in the street; then voice is ported
to Nerathis, the second site; then it is made something sites share.
On 21 December he called the street's voice good enough and the port
to Nerathis was built (its `docs/DESIGN.md`, "Voice, brought from
Amagasa Street"): `src/62-voice.js` and `src/64-sound.js` there are
the street's with options added for a place that is swum, and the
street's were not touched. The same day, at Giles's word, earshot
became a straight line with height counted in every place (decision
32's addendum), the page's fade in both sites with it, and core's
`height_counts` was renamed `max_speed_counts_height`, being the
speed check's alone. Giles deployed and tried Nerathis's voice that
day and called the second site done. The third step followed that
day: the page's side is core's `client/wwwad-voice.js` and
`client/wwwad-sound.js` (its `docs/VOICE.md`, "The page's side"),
and the two sites keep no copy. The pictures on the buttons are
core's too since 22 December (`client/wwwad-icons.js`), for a site's
own Places and Full-screen buttons as well. **The order Giles set
on 22 December** (the design note, milestone 8, has it in full): the
site template gets voice and the pictures (done that day:
`wwwad-site-template` `b4129c7`, with ten steps in its `CHANGES.md`
for an earlier copy, and core's `test/tools/voice.cjs`, a test of
voice any site can run); then the palace, by this session, using
only what the template documents (built and deployed that day, with
a reverb Giles set by ear: `palazzo` `ff2b42b`; its
`docs/DESIGN.md`, "Voice chat", has what the steps left out, which
went back into the template); then Hainmoor, by the agent that
keeps it (done that day by the template's steps, and tried by Giles,
who turned its own sound down a little and found it "worked really
well"; its sixteen notes on the steps were worked into the template,
core and the walking library; a site does not turn its own sound
down when a voice is heard, by his decision that day); then,
added by Giles that day, the Interstice by the same agent, as a
second trial of the corrected steps (done that day; Giles tried it
with a second person and found that a site could not say how loud
voices are, which he called a must-fix: cured in core by a site's
own `mix`, core's `docs/VOICE.md`, "How loud to make it: the mix";
the design note, milestone 8, has the account; core `2d7a06a`, the
site template `38cd362`, and the street, the palace and Nerathis
moved to that core; the same agent then moved the Interstice and
Hainmoor to it, each with Giles's copied settings as its mix, and
its last notes were worked in); then Tallowwick, by Codex (done
that day from the template at `fcbde4e`, the first trial by another
model in another harness, and tried by Giles on the deployed site;
its notes found nothing wrong in the code and
asked that the steps tell the owner, at the listening trial, how to
set the sound and send the numbers back, which they now do; the
design note has the rest). Every site has voice. Earshot does not
go the shorter way round in a place that
repeats, as the Interstice's tower does, and is not to (Giles, 22
December 2026).
Without voice: the bot template (which needs none).
A click on the view no longer takes hold of the mouse (the browser's
pointer lock): taken out on 22 December 2026 at Giles's word, in
`wwwad-walk` (`ebac33f`) and in Nerathis's own swimming code. The
Every site and the site template have it, deployed: Hainmoor, the
Interstice and Tallowwick were moved by their own agents the same
day.
Queued by him for later: a background sound for Nerathis, and its
reverb looked at again after. The palace's radius, twelve metres,
he thinks right for now. The street and Nerathis are deployed with
the shared code (22 December). Several people at once are likely to
use the sites in the last days of December 2026, the first time
more than two have: Giles is getting what he feels is needed done
before then. For that, core has a test with four speaking at once
since 23 December (`39b4d7e`). Its first run found that someone who
turned their microphone off and on was not heard again by those who
had heard them, for up to twenty-two minutes: cured in that commit,
which a site has only once it pins it and is built again (the
design note, "Open questions for Giles", "Voice (milestone 8)").
The site template, the street, the palace and Nerathis are pinned
to it, and Giles deployed those three sites on 23 December and
found them working; the other three sites were moved by their own
agents and deployed the same day. Every site has the cure.
One headless
browser hears another through it. Giles deployed the first cut on
the evening of the 19th, and he on his desktop and a second person on an iPhone heard each
other through it: the first voices over the real thing, the first
`/voice` behind nginx (nothing changed for it), the first iPhone.
The delay was noticeable, in adjoining rooms where each also heard
the other through the wall; not measured. Three points about the
first cut were put to Giles and left until it has had more use
(listed there). Three trial pages
(`wwwad-voice-trials`) were run by Giles that day on a desktop, a
laptop and an Android phone, and found nothing against the draft:
a page's own sound does not come back through the microphone, and a
voice over a WebSocket on two bars of 5G had one glitch in two
minutes. Untried: an iPhone beyond what its browser has, a really
poor connection, any browser but Chrome and Brave. Milestone 9 is
avatars of a visitor's own, made a milestone by Giles on 27 December
2026 and talked through with him that day: a figure in a file that
the wearer's page sends to the site's server, which checks it and
serves a plain form that each site draws in its own manner (the
design note's milestone 9 has the design, the order of work, what a first trial
showed, and what that trial measured on five devices). The whole of
it is built in core (`ddd4cc6`) and in the site template (`830d61c`,
pinned to that core); the palace alone is deployed with it, and
Giles is the one person who has put a figure on (29 December,
below): the
reader and checker (`server/wwwad_server/avatar.py`); the page's
side, which works out where a figure's points are each frame for a
site to draw (`client/wwwad-avatar.js`); and the protocol and the
upload, **decision 33** (28 December 2026, answered by Giles point by
point and built that day): a site takes avatars by `"avatars": true`
in its place file; a wearer's `appearance` names the figure by the
hash of its file; the file goes up a WebSocket of its own, is checked
in a thread and kept in memory, and its plain form is served at
`/avatar/<hash>`; core's visitors code fetches each wearer's figure,
hands a site `v.avatar`, and makes a row in the You panel where a
visitor chooses a file (core's `docs/AVATARS.md` has all of it). The
site template takes avatars, and its `CHANGES.md` has the steps for a
site made from an earlier copy. **Found in building it**: checking a
file on a thread, as decided, cost four people speaking two fifths of
their sound, and one line cured it in core's test of four voices (the
server makes the thread give way sooner, which Giles took; the
design note, milestone 9, "The sixth step, built", has the numbers,
and what else he settled once it was built: six seconds for a check,
a figure put on by the panel's Change, and "avatar" in what a visitor
reads). The fast follow is built too (28 December 2026, core
`2c21414` and the site template `baef950`, pinned to it; the design
note, milestone 9, "The fast follow"): an avatar from an address,
which the visitor's own page reads; and seeing yourself, which a
site asks for with `self: true` and which stands the visitor's own
figure in a frame while the You panel is open. A figure made in
Blender 5.3.1 by a script has been through the reader (28 December
2026, core `e6f24ec`; the design note, milestone 9, "A figure from
Blender"): taken
as the exporter comes, and one fault was cured for it, a movement
now beginning at its first key. The sites are next, and **the
palace was built and then deployed** (28 December 2026, by the
template's steps: `palazzo` `71e74b6`, and the site template at
`c9c53f1` with what it found; the design note, milestone 9, "The
seventh step", and the palace's `docs/DESIGN.md`). Giles deployed
it on 29 December 2026 and put a figure on there, on a desktop and
a phone, with a second visitor: it worked, and what he found
against it is in that part of the design note (the You panel gone
after choosing a file on a phone; no word of an avatar in the box
for joining in; a faint frame). Each had a cure, built that day
(core `2aed125`, the site template `ccc0910`, `palazzo` `87bad2e`),
which he deployed and tried that evening: all three cured. That
second trial found two things more on the phone (the box for an
address shutting, the keyboard over the frame), cured in core
`309d048` (the site template `f3c2de0`, `palazzo` `c32c6f5`).
**Decision 34**, the same day: the box for joining in is the You
panel, frame and all, for which the server tells every page that
a site takes avatars and takes a file from anyone signed in. No
care was taken for what came before, at Giles's word, with one
site to update. Built in core (`081245f`), with the site template
(`62ca039`) and `palazzo` (`69a5869`) pinned to it; the server and
the page must be deployed together. Giles deployed the palace
with it that evening and tried all of it, the cures of `309d048`
too, on a desktop and the folding phone: "I think that's success
there!" A friend's trial that day, on two iPhones, is in the
design note's "Tried by people": no sound in Vaporum until the
microphone was on, not understood; and a wish that the arrow keys
look, which Giles agreed and which was built that day: W, A, S
and D walk and the four arrows look, in `wwwad-walk` (`a6aa1fd`)
and in Nerathis's own swimming code. **Where the sites stand, as
Giles set it out that evening**: every site is to move to the
newest of both shared libraries (core `081245f`, `wwwad-walk`
`a6aa1fd`; the site template `b021204` is pinned to both) with
**avatars in the palace alone for now**, and avatars come to the
others in a separate round once all are deployed. The street
(`27e2f91`), Nerathis (`d70da18`) and the palace (`156b1ea`) are
moved and pushed, and Giles deployed all three and tried them,
reporting on 30 December 2026 that every check passed; the other
four are their keepers' to move. **The Interstice and Hainmoor
are moved too** (`interstice` `203a982`, `hainmoor` `801d968`,
read there: both pins the newest, and neither place file asks
for avatars), deployed by Giles on 30 December 2026 and passing
the same checks as the street. Tallowwick followed, by Codex
(`tallowwick` `cbdadd9`, read there, the same pins and no
avatars), deployed and tried by Giles that day: all right.
Vaporum last, by Codex (`vaporum` `7d7f9cd`, read there, the same
pins and no avatars), deployed and tried by him too. **Every one
of the seven sites is on core `081245f` and `wwwad-walk`
`a6aa1fd`, deployed, with avatars in the palace alone** (30
December 2026). **Two cures from the long talk were built that
day and are deployed nowhere yet**: a change of name, colour or
avatar no longer turns the microphone off (core `2986a6e`); and
an avatar's wearer sees from its eyes (core `6f94661`,
`wwwad-walk` `59b59ac`; the design note, milestone 9, "Seeing
from its eyes"). A file marks its eyes with a node called
`eyes`, an Empty in Blender; core tells a site what its own
visitor is seen as (`worn`); the walking library's `setBody`
puts the view there, keeps a long body out of walls and holds
the view back near one; and a site joins the two with one line.
The body's width, step and drop do not change (Giles: "for
now"). **The site's own figures matter as much** (Giles, the
same day: a gaze that misses is seen at once): each visitor's
is drawn up to 9 per cent shorter or 8 per cent taller, and
every view was from one height. Core `01b5c9c` hands `worn` a
second thing, how the site's own figure is drawn for this
visitor (`{ s, tall, colour }`), and a site puts the view at
its figure's eyes times that. The site template (`a189e29`),
the palace (`3207c00`) and the street (`e024b00`) have it;
Nerathis is on core `6f94661` for the microphone alone,
deployed and tried by him that day. Giles deployed the palace
that day and tried it on a
desktop and a phone: right, but that the cat's head does not
tilt, so its gaze cannot be seen, and that a pilaster's base
was cut open by the view from a cat's height (the palace's
camera drew nothing nearer than 0.25 m; now 0.1 m, `f46401b`,
with the far houses drawn nearer in depth so that the
hillside does not eat them, `18e90c9`; he deployed both, and
a little flicker is left at the far shoreline, queued). The
street is deployed and tried too. He queued things
to talk through after this round (the design note, "Open
questions for Giles"): which way a figure looks up or down,
an avatar's or a site's own, in every site; "take it off" in
the You panel; the frame round a visitor's own figure in
every site, avatars or none. **A site may be open to
everyone** (decision 21's addendum, that day, for his writing
about the project in public): a list of emails kept out in
place of the list of those let in, chosen by one line of a
site's settings (core `55b4e5f`). The site template
(`839a834`), the street (`c6981f1`), the palace (`852d22c`)
and Nerathis (`b817ea3`) are pinned to it, and Giles deployed
and opened those three that day and tried them with the real
Google: all right. The other four sites are their keepers' to
move, one at a time, since the machine cannot carry several
agents' tests at once (Giles, that day); until each is moved
and opened it is for friends only. **Hainmoor and the
Interstice are moved** (`hainmoor` `07ed66e`, `interstice`
`ddd157b`, read there: core `55b4e5f`, and their notes say
deployed and open), updated and tested by Giles that day.
**Tallowwick too**, by Codex (`tallowwick` `24aa7ad`, read
there: core `55b4e5f`, and the view from its figures' eyes
by its commit's account), deployed and tested by Giles that
day. Vaporum last (`vaporum` `a7381bc`, read there: the same
pin and the eyes), deployed and tested by him too. **All
seven sites are open to anyone with a Google account, on core
`55b4e5f`** (30 December 2026), ahead of his post about the
project. **Gaze**, which way a figure looks up or down: what
was worked on in Vaporum first turned out to be that site's
own fault, cured there (31 December 2026). Giles would have
the look shown in every site. The street (`amagasa`
`1f28475`) and the palace (`palazzo` `6e6c54f`) tip their
figures' heads with it, deployed and tried by him that day,
and the site template does the same (`e3eb52f`, tried by
nobody). Hainmoor and the Interstice are on their agent's
list. **An avatar's head tips too, as a trial he agreed to
that day**: built in core (`be1f55b`), where the head is
the bone a file's `eyes` hang from, with the site template
(`85a986f`) and the palace (`palazzo` `ac5b8de`) pinned to it;
he deployed the palace that day and tried it with the cat on
a desktop and a phone: right (the design note, milestone 9,
"A head that tips"). Found beside it, and his to decide: the
figure in the You panel's frame was seen from below by
someone looking up, as a cat's wearer mostly is. Cured the
same day for an avatar, which core turns to be seen level
(core `407838b`, the site template `411897b`, `palazzo`
`874db36`, which he deployed and tried that day: all right);
a site's own figure in the frame is not turned yet, and is
queued with the frame in every site. **Tours for the owner to
look at**, the same day: Giles would have every site's agent,
of any model, answer "give it a go" with links to views of the
thing, as Vaporum's does, and bake it in only once he has
looked. The site template has a working tour (`?tour=courtyard`
in the page's address) and says so in its `AGENTS.md`, "Showing
the owner" (`8ec527e`, pinned to core `0c841be`, both pushed
that day once Vaporum's agent had read it three times, its
points were taken, and it called it done; the design note,
"Done outside any milestone", has the account). The palace
has a tour since that day, as a trial of the steps on an older
site (`?tour=palace`, deployed and working there by his
report). Vaporum took the update on 1 January 2027, keeping
its own tours, and what its agent found went into the template
and core (the template's tour tests now open a real address:
core `e7389ac`). Giles then had it closed out in every site:
the street (`?tour=street`) and Nerathis (`?tour=city`) have
tours, built by this session that day; Hainmoor, the
Interstice and Tallowwick are their keepers' to do. **A touch
numbered below zero** stopped two iPhones swimming in Nerathis
on 31 December 2026 (cured and confirmed there that night),
and the same comparison is cured in the walking library
(`wwwad-walk` `6ef3ccb`), which each walking site has once it
moves its pin.
**Queued by him for
discussion once avatars have settled**: a repository or
template of its own for making an avatar, since someone who
wants to make one may have no wish to build a site.
**The order Giles set that day**: the palace, the street and
Nerathis deployed; then Tallowwick and Vaporum Base ported by
their agents from the template's entry of 30 December in
`CHANGES.md` (Vaporum's builds go by colour, Tallowwick's
figures by the shared sizes), for a trial with figures that
look like people (both ported with the open-site round, by
their commits' account); then where a
swimmer sees from in Nerathis, which is the middle of a dolphin
now; then avatars in the other sites; and then the list is
looked at again.
On the night of the 29th he and a friend talked by voice for a
long while across four deployed sites, the sound
"impeccable throughout": the design note's "Tried by people" has
it, and what they noticed is filed under "Open questions for
Giles" and "Someday, maybe", each as "From the long talk of 29
December 2026".
The frame round a visitor's own figure is each site's
to dress (the palace's is gilt), with the scene inside it washed
out. After it: the Interstice, with the
Cartographer, by its own agent; then the rest by their keepers.
Milestone 10 is a better chat box. The tests in every repository run in
headless Chromium only; Giles and a few friends have used the deployed
sites on desktops and phones, one of them an iPhone.

## Commands

There is nothing to build or test here. In a site's repository:

```
npm install
npm test            # every test that site has; run browser tests one at a time
npm run serve       # that site on its own port (core's scripts/serve.cjs)
```

## Rules for working on the project

These hold in every repository; each one's `CLAUDE.md` repeats what
applies to it.

- **Look at what you build.** A 3D scene cannot be reviewed by reading
  code. After any visual change, render pictures and view them. After any
  change to geometry or colliders, run the walking routes. Never
  re-record route expectations just to make a failure go away.
- **Keep each site a page that works alone.** With the server unreachable
  it must still load and be walkable, just empty of other people. It
  starts without its static files too, when they do not come. Opened
  straight from disk it gets none of them, which Giles has said need
  not be supported (17 December 2026, under decision 30).
- **Do not fuse the scenes into one engine.** Sites own their rendering.
  What is shared is the protocol, core's client code and, for sites that
  want it, the walking library (decision 16). Core stays free of walking
  and the walking library free of the network.
- **What is shared is changed in its own repository**, tested there, and
  then pinned by each site. No private copies.
- **Keys and people's addresses never go in a repo**: Google client
  secrets, session secrets, and the lists of allowed emails. Do not ask
  Giles to paste a secret into a conversation. The server's sign-in code
  has no test-only path and must not gain one (decision 21).
- **Names and chat are untrusted text.** Never put them into `innerHTML`,
  a shader, or a URL without escaping. Use `wwwadCleanName`,
  `wwwadCleanText` and `wwwadCleanColour` from core. The server cleans
  them, and a page must not rely on that: another site's server may not.
- **A change to the protocol is a design decision.** It is raised with
  Giles, written down in `DESIGN.md` here and in core (its
  `docs/PROTOCOL.md` and the top of `protocol.py`), and the server, the
  client and their tests are kept in step.
- **If a site's Places change, change its `place.json` too**, and
  remember that other sites' portals ask for some of those places by
  name.
- Phones matter as much as desktops.
- **Every command Giles must run goes in a command block**, not only in a
  sentence, in deploy notes and in messages.

## Owner preferences

- Giles reviews design decisions. If a change contradicts
  `DESIGN.md`, stop and raise it; do not quietly redesign.
- Say what a claim rests on: read in the source, shown by a test,
  documented, or only plausible.
- Update `DESIGN.md` when a decision is made or an open question
  closes.
- Commit or push only when asked. Commit directly to `main`.
