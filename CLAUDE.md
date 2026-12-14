# World-wide WAD

A cheap-and-cheerful metaverse. Each world is an ordinary web page that renders
its own walkable 3D scene; a shared protocol lets visitors see each other and
chat; portals between worlds are plain links.

Read `docs/DESIGN.md` before changing anything. It records what has been
decided, what is deliberately out of scope, and what is still open.
`docs/SCENES.md` explains how the existing scenes are built and tested.

## State of the repo

- `scenes/amagasa/`: the street, the one scene still here; finished, and
  checked on desktop and phones. **On 14 December 2026 it was moved to a
  repository of its own** (`~/Dev/amagasa`, `gpjt/amagasa`; decision
  24), built on `wwwad-core` and `wwwad-walk`. The copy here is the one
  still deployed, until Giles swaps them (that repository's
  `docs/DEPLOY.md`); after that it is to be removed from here, with
  `walk/`, `client/` and `server/`. Do not change the street here:
  change it there.
- The palace, the first scene, moved to a repository of its own on 13
  December 2026 (`~/Dev/palazzo`, `gpjt/palazzo`), built on `wwwad-core`
  and `wwwad-walk`. Giles deployed it from there and confirmed it on 14
  December, and it was removed from here. It is served on port 8766 by
  its own `npm run serve`.
- Hainmoor, the third scene (a henge and a barrow on a moor in fog), was
  built here from copies of the palace's code. On 12 December 2026 it
  moved to a repository of its own (`~/Dev/hainmoor`, `gpjt/hainmoor`),
  built on `wwwad-core` and `wwwad-walk`; Giles deployed it from there
  and on 13 December it was removed from here. It is served on port 8767
  by its own `npm run serve`.
- Nerathis, the fourth site, is in a repository of its own
  (`~/Dev/nerathis`, `gpjt/nerathis`) and is served on port 8768 by its
  own `npm run serve`. The street has a portal to each of the other
  three.
- `server/`: the presence and chat relay, in Python. Giles reads this code:
  keep it plain, commented where a reason is not obvious, and split as it
  is now (`protocol.py` checks messages, `room.py` holds the rules and does
  no I/O, `auth.py` is signing in with Google and the session cookie,
  `app.py` is the network). `server/tests/mock_google.py` is a stand-in
  for Google that every test server signs in against; the server's own
  sign-in code has no test-only path, and must not gain one (decision 21).
- `client/wwwad-chat.js`: the shared chat box. It needs a page and the
  client, but no scene; sites style it with CSS variables.
- `client/wwwad-visitors.js`: other people, apart from how they look:
  joining in (a visitor is a watcher until then; decision 19 in the design
  note), who is here, names over heads, the chat box's wiring. A scene
  gives it a camera and a function that draws the list.
- `client/wwwad-links.js`: portal links: building one, reading the one
  that brought a visitor (arrival point, where from, name and colour), and
  what a site does when a visitor nears a portal or walks into it. A scene
  keeps its portals' looks and says which one the visitor is at.
- `client/wwwad.js`: the shared client library. No rendering, no
  dependencies; it must keep working in Node as well as in a browser.
- `test/`: every browser test. The end-to-end ones (two browsers in one
  scene; one browser at the street's side of its three portals, with
  stand-ins for the other sites),
  and the per-scene tools, which take a scene's name: `shot.cjs`
  (screenshots and walking routes), `prod.cjs`, `live.cjs`, `fail.cjs`.
  `scenes.cjs` is what they share; `server.cjs` starts a server with
  sign-in set up against the stand-in for Google. A scene's
  own `test/` folder holds only its route files.
- `scripts/serve.cjs`: runs the street locally, with its server.
- `sites.json` and `scripts/sites.mjs`: where each site is, written into
  the pages at build time for the portals. The default is four ports of
  one machine (the street's is the first; the others are served from
  their own repositories); `WWWAD_SITES=deploy/sites.json npm run build` builds for
  the deployed addresses. `deploy/` and `docs/DEPLOY.md` are how the
  street is deployed, at `amagasa.gpjt.dev` (Giles did it on 10 December
  2026, with the palace and the moor, which have since moved).
- Milestones 1 and 2 are built: presence and chat in both scenes, each
  served as its own site, with a portal each way. Milestone 3 (Hainmoor,
  then the refactor into shared libraries) is built. Milestone 4 (sign-in
  and deploying) is done; next is milestone 5: a core that other people
  can build on, found by building a fourth scene in a repo of its own:
  Nerathis, a drowned city one swims through (decision 23; built, with
  portals both ways; deployed at `nerathis.gpjt.dev` on 12 December 2026). The bot is milestone 6. Things put off are
  under "Someday, maybe" in the design note. The tests run in
  headless Chromium only. Giles has tried chat, seeing other sessions and
  walking between sites himself, from desktop Chrome and Brave on his phone
  (8 December 2026): a sanity check, not exhaustive. The first other
  person, a friend, joined on the deployed sites on 10 December 2026 and
  Giles showed him round.
- `walk/wwwad-walk.js`: the shared walking library, as the street still
  uses it. Since 12 December 2026 its home is the repository
  `wwwad-walk` (`~/Dev/wwwad-walk`), where changes are made first; this
  copy goes when the street moves out. What it is: the body and its
  collisions, input, the Places menu and the controls round the view. No
  network, no three.js. A scene gives it colliders, floors, its ground
  rule and its places.
- What is still alike in each scene's `90-player.js` and was left there on
  purpose: the frame loop, the resolution tuner, start-up and the debug
  hooks, which are tied to how each scene renders.

## Commands

```
npm install
npx playwright install chromium     # again after any Playwright upgrade; or set CHROME_PATH
npm run check                       # build the scenes + syntax check
npm run smoke                       # build, then two quick headless checks
npm test                            # build, then every test there is
npm run serve                       # build, then serve the street on http://127.0.0.1:8765/
```

The server needs `uv` (https://docs.astral.sh/uv/); `uv` fetches the rest.
`npm test` is `check`, then `test:server` (pytest), `test:client` (the
library against the real server, in Node), `test:presence` (two browsers
against the real server), `test:portal` (the street's side of its three portals,
with stand-ins for the other sites), then `test:amagasa`. Each can
be run alone. To try the street from a phone on the same network, add
`-- --host 0.0.0.0` to `npm run serve` and open the computer's address.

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
then re-record with `RECORD=1 node test/shot.cjs <scene> <file>`. Never re-record just to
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
  is shared is the protocol, the code in `client/` and, for scenes that
  want it, the walking library in `walk/` (decision 16 in the design
  note). Keep `walk/` free of the network and `client/` free of walking.
  Rendering code may still be copied between scenes.
- **Keys and people's addresses never go in the repo**: Google client
  secrets, session secrets, and the lists of allowed emails. They live in
  files outside it (`docs/SIGN-IN-SETUP.md`). Do not ask Giles to paste a
  secret into a conversation.
- **Use the shared helpers for untrusted text**: `wwwadCleanName`,
  `wwwadCleanText` and `wwwadCleanColour` in `client/wwwad.js`.
- **Names and chat are untrusted text.** Never put them into `innerHTML`, a
  shader, or a URL without escaping. Draw them with `textContent` or canvas
  `fillText`. The server cleans them, and the page must not rely on that:
  another site's server may not.
- **A change to the protocol is a design decision.** It is written down in
  `docs/DESIGN.md` and at the top of `server/wwwad_server/protocol.py`;
  keep the two, the server, the client and their tests in step.
- **If the street's Places change, change `scenes/amagasa/place.json` too.**
  The server uses that list to tell a menu jump from an impossible move.
- **No real brands, people or copied artwork** in scene content. All signage
  is invented.
- **Paint textures in code by default.** An image file is allowed when code
  cannot reasonably make the thing (the first is the view of the palace in
  the street's gate). Each one needs: the reason, stated where it is used;
  a known origin (rendered from our own scenes, or made by Giles) with how
  to remake it written down; and to be small and built into the page, so
  that a scene stays one file that works alone.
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
