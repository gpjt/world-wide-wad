# World-wide WAD

A cheap-and-cheerful metaverse. Each world is an ordinary web page that renders
its own walkable 3D scene; a shared protocol lets visitors see each other and
chat; portals between worlds are plain links.

Read `docs/DESIGN.md` before changing anything. It records what has been
decided, what is deliberately out of scope, and what is still open.
`docs/SCENES.md` explains how the two existing scenes are built and tested.

## State of the repo

- `scenes/palazzo/` and `scenes/amagasa/`: two finished single-player scenes.
  They work and have been checked on desktop and phones. Nothing else exists
  yet: no server, no protocol code, no client library.
- The next job is Milestone 1 in `docs/DESIGN.md`.

## Commands

```
npm install
npx playwright install chromium     # or set CHROME_PATH to an installed Chrome
npm run check                       # build both scenes + syntax check
npm run smoke                       # build, then drive both pages headlessly
```

Each scene builds to `scenes/<name>/dist/index.html`, one self-contained page.
`dist/` and `shots/` are generated and ignored by git.

## Rules for working here

- **Look at what you build.** A 3D scene cannot be reviewed by reading code.
  After any visual change, render screenshots with `test/shot.cjs` and view
  them. After any change to geometry or colliders, run the walking routes.
- **Keep each scene a page that works alone.** A scene with the server
  unreachable must still load and be walkable, just empty of other people.
- **Do not fuse the scenes into one engine.** Sites own their rendering. What
  is shared is the protocol and a small client library (see the design note).
- **Names and chat are untrusted text.** Never put them into `innerHTML`, a
  shader, or a URL without escaping. Draw them with `textContent` or canvas
  `fillText`.
- **No real brands, people or copied artwork** in scene content. All signage is
  invented and all textures are painted in code.
- The scenes have no runtime dependency except three.js 0.185.1 from jsDelivr.
  Keep it that way unless there is a strong reason.
- Phones matter as much as desktops. Test touch as well as keyboard and mouse.

## Owner preferences

- Giles reviews design decisions. If a change contradicts `docs/DESIGN.md`,
  stop and raise it; do not quietly redesign.
- Say what a claim rests on: read in the source, shown by a test, documented,
  or only plausible.
- Update `docs/DESIGN.md` when a decision is made or an open question closes.
