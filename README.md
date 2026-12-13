# World-wide WAD

A cheap-and-cheerful metaverse: every world is an ordinary web page that
renders its own walkable 3D scene, visitors on the same page can see each
other and chat, and portals between worlds are plain links.

Today this repo holds two scenes, a small Python server and a client
library. In every scene visitors see each other and can chat. Two more
sites are in repositories of their own: Hainmoor, standing stones on a
moor in fog (`gpjt/hainmoor`, built here and moved out in December 2026),
and Nerathis, a drowned city (`gpjt/nerathis`). Every site has a portal
to each of the other three. The code they share is being moved out too:
the server and the client to `gpjt/wwwad-core`, walking to
`gpjt/wwwad-walk`; the street and the palace still use the copies here.

- `docs/DESIGN.md` what is being built, what has been decided, what is open
- `docs/SCENES.md` how the scenes work and how to test them
- `docs/SIGN-IN-SETUP.md` getting keys from Google for sign-in
- `docs/DEPLOY.md` how the sites were put on the internet
- `CLAUDE.md` working rules for Claude Code
- `scenes/palazzo` Palazzo Lariano, a lakeside palace
- `scenes/amagasa` Amagasa Street, a rain-wet neon backstreet
- `server` the presence and chat relay (Python)
- `client` the client library that pages and bots use to talk to it, with
  the chat box, other visitors and portal links for pages
- `walk` the walking controls the scenes share (optional for a site)
- `test` the browser tests
- `deploy` the deployed sites' addresses, and nginx and systemd files for them
- `sites.json` where each site is on a developer's machine, for the portals

## Quick start

```
npm install
npm run build
```

Then open `scenes/palazzo/dist/index.html` or `scenes/amagasa/dist/index.html`
in a browser, or serve the folder with any static file server. The page
fetches three.js from jsDelivr, so it needs a network connection. Opened
this way, each scene is single-player.

To walk Amagasa Street with other people, install
[uv](https://docs.astral.sh/uv/) and run:

```
npm run serve
```

Then open http://127.0.0.1:8765/ in two browser windows. Each starts as a
watcher; press Join in and give a name to be seen and to chat. The same command serves the palace on port 8766, as a separate
site; the gate at the end of the street's catwalk leads to it. The
portals to Hainmoor (port 8767) and Nerathis (8768) lead somewhere when
`npm run serve` is also running in those repositories.

To run the headless checks:

```
npx playwright install chromium
npm test
```
