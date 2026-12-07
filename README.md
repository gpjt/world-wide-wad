# World-wide WAD

A cheap-and-cheerful metaverse: every world is an ordinary web page that
renders its own walkable 3D scene, visitors on the same page can see each
other and chat, and portals between worlds are plain links.

Today this repo holds two finished single-player scenes and a design note.
The networked parts are not built yet.

- `docs/DESIGN.md` what is being built, what has been decided, what is open
- `docs/SCENES.md` how the two scenes work and how to test them
- `CLAUDE.md` working rules for Claude Code
- `scenes/palazzo` Palazzo Lariano, a lakeside palace
- `scenes/amagasa` Amagasa Street, a rain-wet neon backstreet

## Quick start

```
npm install
npm run build
```

Then open `scenes/palazzo/dist/index.html` or `scenes/amagasa/dist/index.html`
in a browser, or serve the folder with any static file server. The page
fetches three.js from jsDelivr, so it needs a network connection.

To run the headless checks:

```
npx playwright install chromium
npm run smoke
```
