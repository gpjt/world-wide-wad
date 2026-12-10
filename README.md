# World-wide WAD

A cheap-and-cheerful metaverse: every world is an ordinary web page that
renders its own walkable 3D scene, visitors on the same page can see each
other and chat, and portals between worlds are plain links.

Today this repo holds three scenes, a small Python server and a client
library. In every scene visitors see each other and can chat. Each has a
portal to each of the other two.

- `docs/DESIGN.md` what is being built, what has been decided, what is open
- `docs/SCENES.md` how the scenes work and how to test them
- `docs/SIGN-IN-SETUP.md` getting keys from Google for sign-in (not built yet)
- `docs/DEPLOY.md` putting the three sites on the internet (not yet done)
- `CLAUDE.md` working rules for Claude Code
- `scenes/palazzo` Palazzo Lariano, a lakeside palace
- `scenes/amagasa` Amagasa Street, a rain-wet neon backstreet
- `scenes/hainmoor` Hainmoor, standing stones on a moor in fog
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

Then open `scenes/palazzo/dist/index.html`, `scenes/amagasa/dist/index.html`
or `scenes/hainmoor/dist/index.html` in a browser, or serve the folder with any static file server. The page
fetches three.js from jsDelivr, so it needs a network connection. Opened
this way, each scene is single-player.

To walk Amagasa Street with other people, install
[uv](https://docs.astral.sh/uv/) and run:

```
npm run serve
```

Then open http://127.0.0.1:8765/ in two browser windows. Each starts as a
watcher; press Join in and give a name to be seen and to chat. The same command serves the palace on port 8766 and the moor
on 8767, as separate sites; the gate at the end of the street's catwalk
leads to the palace, and the far end of its drinking alley to the moor.

To run the headless checks:

```
npx playwright install chromium
npm test
```
