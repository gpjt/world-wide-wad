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
| `gpjt/ivo-bot` | Ivo, a bot: the cook at the street's noodle counter, whose lines a Claude model writes |
| `gpjt/wwwad-site-template` | A small site to start your own from: a courtyard in flat colours, with instructions for a coding agent |
| `gpjt/wwwad-bot-template` | A small bot to start your own from: it stands or walks a round, and repeats what is said to it |
| `gpjt/flavio-bot` | Flavio, a bot: the palace's gardener, who walks between the rose beds on its terrace |
| `gpjt/bert-shortmeasure-bot` | Bert Shortmeasure, a bot: the landlord of Tallowwick's tavern, built from the bot template with another coding agent |

Each of the first four sites had a portal to each of the other three
until 18 December 2026; the Palazzo and Hainmoor are now joined
through the Interstice, and the rest of those portals stand. Tallowwick has one to Amagasa Street. (The street had one back
from 17 to 18 December 2026; that way is now through the Interstice.) The
Interstice is there so that sites need not all be joined to each other
directly: it has a doorway to each of the other five, and a new site
needs only a portal to it and a doorway in it (`DESIGN.md`, decision
31). Amagasa Street, the Palazzo and Hainmoor have a portal to it,
built on 18 December 2026 (the Palazzo's and Hainmoor's in place of
their portals to each other); Nerathis and Tallowwick have none yet. To join in at any of
them a visitor signs in with Google and must be on that site's list.

## Here

- `DESIGN.md` what is being built, what has been decided and why, what
  is open, the milestones, and what people have tried on real devices
- `VOICE.md` voice chat, which is milestone 8: the idea, what it
  would cost as measured in December 2026, and what has been agreed
  so far. None of it is built
- `CLAUDE.md` working rules for Claude Code

To build or run one of these sites, start in its repository. To build
a site of your own, start from `gpjt/wwwad-site-template`, and a bot
from `gpjt/wwwad-bot-template`: each says how to run and deploy what
you make. `wwwad-core`'s `docs/` have the general account of deploying
and of setting up sign-in.

## Licence

See `LICENSE`.
