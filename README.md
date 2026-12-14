# World-wide WAD

A cheap-and-cheerful metaverse: every world is an ordinary web page that
renders its own walkable 3D scene, visitors on the same page can see each
other and chat, and portals between worlds are plain links.

This repository is where the project began, and until December 2026 it
held everything. The code has since moved to repositories of its own, one
for each site and two for what they share. What is here now is the
project's design record and the notes for the machine the sites run on.

## Where things are

| Repository | What it is |
|---|---|
| `gpjt/wwwad-core` | the presence and chat server (Python), the protocol and its client, the chat box, other visitors, portal links, sign-in with Google |
| `gpjt/wwwad-walk` | walking: the body and its collisions, input, the Places menu (optional for a site) |
| `gpjt/amagasa` | Amagasa Street, a rain-wet neon backstreet at night: `amagasa.gpjt.dev` |
| `gpjt/palazzo` | Palazzo Lariano, a lakeside palace in daylight: `palazzo.gpjt.dev` |
| `gpjt/hainmoor` | Hainmoor, standing stones on a moor in fog: `hainmoor.gpjt.dev` |
| `gpjt/nerathis` | Nerathis, a drowned city one swims through: `nerathis.gpjt.dev` |

Every site has a portal to each of the other three. To join in at one of
them a visitor signs in with Google and must be on that site's list.

## Here

- `docs/DESIGN.md` what is being built, what has been decided, what is
  open, and the milestones
- `docs/DEPLOY.md` the machine the sites run on, and its nginx
  (`deploy/nginx.conf`); each site's own steps are in its repository
- `docs/SCENES.md` how the first scenes were built and tested, as written
  when they were here; kept for now as a record
- `CLAUDE.md` working rules for Claude Code

To build or run a site, start in that site's repository. To build a site
of your own, start in `wwwad-core`.

## Licence

See `LICENSE`.
