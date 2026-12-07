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
npx playwright install chromium     # again after any Playwright upgrade; or set CHROME_PATH
npm run check                       # build both scenes + syntax check
npm run smoke                       # build, then two quick headless checks
npm test                            # build, then every test for both scenes (about 5 minutes)
```

The tests need two things from the machine they run on:

- **A network connection**, to fetch the pages' web fonts from Google Fonts.
  `NO_FONTS=1` blocks those requests and tests the fallback fonts instead.
- **A Japanese system font** (any of the Noto CJK JP, Hiragino, Yu or IPA
  families). Amagasa paints its signs in Japanese only when the device has
  one, and otherwise in Latin. Without one the Japanese signage goes
  untested. Check with `fc-list :lang=ja`.

The tests assert: a failed check prints `FAIL` and the exit code is 1. They
check behaviour, not appearance, so screenshots still have to be looked at.
Run them one at a time, as `npm test` does; several software-rendered
browsers at once make screenshots time out.

The walking-route files (`routes.json`, `routes2.json`, `walk.json`) hold the
expected end point of every leg. For the street these were recorded from the
scene as it stood on 7 December 2026, not written from design intent. If a
deliberate change to geometry moves them, check the new routes by eye and
then re-record with `RECORD=1 node shot.cjs <file>`. Never re-record just to
make a failure go away.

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
- The scenes have one required runtime dependency: three.js 0.185.1 from
  jsDelivr. They also request web fonts from Google Fonts for the interface
  text (Zen Maru Gothic on the street; Bodoni Moda and Figtree at the
  palace). The fonts are optional: the page must work and look acceptable
  when they fail to load. Add nothing else unless there is a strong reason.
- Phones matter as much as desktops. Test touch as well as keyboard and mouse.

## Owner preferences

- Giles reviews design decisions. If a change contradicts `docs/DESIGN.md`,
  stop and raise it; do not quietly redesign.
- Say what a claim rests on: read in the source, shown by a test, documented,
  or only plausible.
- Update `docs/DESIGN.md` when a decision is made or an open question closes.
