# World-wide WAD

A cheap-and-cheerful metaverse: every world is an ordinary web page that
renders its own walkable 3D scene, visitors on the same page can see each
other and chat, and portals between worlds are plain links.

This repository is where the project began, and until December 2026 it
held everything. The code has since moved to repositories of its own, one
for each site and two for what they share. What is here now is the
project's history and road map.

## Where things are

| Repository | What it is |
|---|---|
| `gpjt/wwwad-core` | the presence and chat server (Python), the protocol and its client, the chat box, other visitors, portal links, sign-in with Google, a site's pictures and other files served beside its page |
| `gpjt/wwwad-walk` | walking: the body and its collisions, input, the Places menu (optional for a site) |
| `gpjt/amagasa` | Amagasa Street, a rain-wet neon backstreet at night: `amagasa.gpjt.dev` |
| `gpjt/palazzo` | Palazzo Lariano, a lakeside palace in daylight: `palazzo.gpjt.dev` |
| `gpjt/hainmoor` | Hainmoor, standing stones on a moor in fog: `hainmoor.gpjt.dev` |
| `gpjt/nerathis` | Nerathis, a drowned city one swims through: `nerathis.gpjt.dev` |
| `gpjt/tallowwick` | Tallowwick, a market town on several levels, built from the site template with another coding agent: `tallowwick.gpjt.dev` |
| `gpjt/interstice` | The Interstice, the hub: an endless tower drawn as an old engraving, with a doorway to each of the other sites, built from the site template with a second Claude Code session: `interstice.gpjt.dev` |
| `gpjt/vaporum` | Vaporum Base, a holiday on the Moon in the year 2000 as imagined in 1979, being built from the site template with another coding agent since 23 December 2026; not yet deployed |
| `gpjt/ivo-bot` | Ivo, a bot: the cook at the street's noodle counter, whose lines a Claude model writes |
| `gpjt/wwwad-site-template` | A small site to start your own from: a courtyard in flat colours, with instructions for a coding agent |
| `gpjt/wwwad-bot-template` | A small bot to start your own from: it stands or walks a round, and repeats what is said to it |
| `gpjt/flavio-bot` | Flavio, a bot: the palace's gardener, who walks between the rose beds on its terrace |
| `gpjt/bert-shortmeasure-bot` | Bert Shortmeasure, a bot: the landlord of Tallowwick's tavern, built from the bot template with another coding agent |
| `gpjt/wwwad-avatar-trials` | A throwaway page and four figures made by script, written to try avatars from files on real devices before any of it was built. Nothing depends on it |

The Interstice is there so that sites need not all be joined to each
other directly: it has a doorway to each of the other five, and a new
site needs only a portal to it and a doorway in it (`DESIGN.md`,
decision 31). Each of the first four sites has a portal to it, built
on 18 and 19 December 2026, and so has Tallowwick, in place of the
one it had to Amagasa Street. Until then each of the first four had a portal to each of the
other three. Four of those six ways stand: Amagasa Street with the
Palazzo and with Hainmoor, and Nerathis with the Palazzo and with
Hainmoor. The Palazzo and Hainmoor, and Amagasa Street and Nerathis,
are joined through the Interstice, as Amagasa Street and Tallowwick
are. Vaporum Base, the newest, has its portal to the Interstice and
no doorway there yet. To join in at any of
them a visitor signs in with Google and must be on that site's list.

## Here

- `DESIGN.md` what is being built, what has been decided and why, what
  is open, the milestones, and what people have tried on real devices
- `VOICE.md` voice chat, which is milestone 8: the idea, what it
  would cost as measured in December 2026, what has been agreed so
  far, a draft of the server's side, and what trials on real devices
  found. The server's side was built in core on 19 December 2026,
  and by 22 December every site had voice, from code they share in
  core: the milestone was called done that day
- `CLAUDE.md` working rules for Claude Code

Where it stands, 28 December 2026: presence, chat, portals, sign-in,
bots, the two templates and voice chat are built and in use (milestones
1 to 8). Under way is milestone 9, a figure of a visitor's own, brought
in a file: the parts in core are built, how a file is sent and kept is
decided (`DESIGN.md`, decision 33), and no deployed site has it yet.

To build or run one of these sites, start in its repository. To build
a site of your own, start from `gpjt/wwwad-site-template`, and a bot
from `gpjt/wwwad-bot-template`: each says how to run and deploy what
you make. `wwwad-core`'s `docs/` have the general account of deploying
and of setting up sign-in.

## Licence

See `LICENSE`.
