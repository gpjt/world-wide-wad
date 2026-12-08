# World-wide WAD

A cheap-and-cheerful metaverse: every world is an ordinary web page that
renders its own walkable 3D scene, visitors on the same page can see each
other and chat, and portals between worlds are plain links.

Today this repo holds two scenes, a small Python server and a client
library. On Amagasa Street, visitors see each other and can chat; the
palace is still single-player and there are no portals yet.

- `docs/DESIGN.md` what is being built, what has been decided, what is open
- `docs/SCENES.md` how the two scenes work and how to test them
- `CLAUDE.md` working rules for Claude Code
- `scenes/palazzo` Palazzo Lariano, a lakeside palace
- `scenes/amagasa` Amagasa Street, a rain-wet neon backstreet
- `server` the presence and chat relay (Python)
- `client` the client library that pages and bots use to talk to it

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

Then open http://127.0.0.1:8765/ in two browser windows, give each a name,
and step in. The same command serves the palace on port 8766, as a second
site; the gate at the end of the street's catwalk leads there.

To run the headless checks:

```
npx playwright install chromium
npm test
```
