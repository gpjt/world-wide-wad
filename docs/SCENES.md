# The scenes: how they are built and tested

The palace and the street were written in a chat session and published as single pages.
Hainmoor, the third, was built in this repo from copies of the palace's code; it has
its own section below, and the table and the notes that follow are about the first two.
They share an approach and a walking controller that was copied from the
palace to the street and then adapted. They do not share scene code. Both
include the shared files in `client/` (network client, chat box, portal
links); see "Other visitors" below.

| | Palazzo Lariano | Amagasa Street |
|---|---|---|
| Folder | `scenes/palazzo` | `scenes/amagasa` |
| Setting | Idealised lakeside palace, daylight | Rain-wet neon backstreet, night |
| Script size | about 100 KB | about 230 KB |
| Lighting | Real lights: a sun with shadows, one point light | None at runtime; baked into vertex colours |
| Materials | Stock three.js, one custom shader, the stock `Water` | 17 custom shader materials |
| Post-processing | None | Bloom, colour grade, FXAA or MSAA |
| Test flag | `window.__PALAZZO_TEST__` | `window.__SCENE_TEST__` |

## Build

`build.mjs` joins `src/*.js` in file-name order into one inline
`<script type="module">`, replacing `/*__CODE__*/` in `src/page.html`.
Each build puts the shared files from `client/` in ahead of the scene's own.
Output: `dist/index.html` (the page) and `dist/app.mjs` (for `node --check`).
The files are plain scripts sharing one scope, not ES modules; the numeric
prefixes set the order and later files use names defined in earlier ones.

three.js 0.185.1 loads from jsDelivr through an import map in `page.html`.
There are no model or sound files: textures are painted on a canvas at load
and the rain sound is synthesised. The exceptions are the pictures seen
through the portals, each a small rendering of another scene that the
build puts into the page: `portal-<place>.jpg` in each scene's `src`
(three per scene; the one of Nerathis is rendered in that site's own
repository). Each scene's `build.mjs` says how to remake its pictures.

## What both scenes have in common

- **Batched static geometry.** Builders add geometry to a per-material list;
  everything is merged into a few meshes at the end.
- **Explicit collision data.** `colliders` holds boxes
  `{x0,x1,z0,z1,y0,y1}` and posts `{cx,cz,r,y0,y1}`. `floors` holds walkable
  surfaces `{x0,x1,z0,z1,y}` where `y` may be a function for ramps and
  stairs. Where there is no floor you cannot walk. A bot can use the same
  lists.
- **Walking controller** (`walk/wwwad-walk.js`, shared by the three scenes):
  a body with a radius, a step
  height and a refusal to walk off drops. Keyboard, mouse look with pointer
  lock, a touch joystick on the left of the screen and drag-to-look on the
  right. A "Places" menu jumps to named spots (`PLACES`: name, x, z, heading,
  pitch). These are natural arrival points. Each scene's `src/90-player.js`
  gives the shared code its places and its rule for what the ground is:
  floors only on the street; floors over land, but not the lake, at the
  palace; land everywhere and floors under the barrow on the moor.
- **A boot log and no title card** (decision 20 in the design note). While
  the scene is made the page is black with green monospaced lines, one
  per step, each with the seconds since the page opened; `window.__boot`
  adds a line. When the scene is ready the log fades and the visitor is
  walking at the first place, or the one the link names. Pointer lock
  starts on the first click in the view and sound from its button, both
  click handlers. Each scene still has an overview camera (`walker.mode
  === 'intro'`), reached only by the test hooks, which use it to remake
  the pictures in the other scenes' portals.
- **Debug hooks.** When the test flag is set the page exposes `window.__dbg`
  (move the camera, walk a route, read stats) and `window.__ready`.

## Palazzo Lariano, file by file

- `00-core.js` renderer, camera, quality settings, helpers
- `10-textures.js` painted textures; UVs are in metres
- `30-builders.js` geometry builders, `colliders`, `floors`
- `40-terrain.js` one height function from the quay to the far mountains
- `50-sky-water.js` sky, sun and the lake
- `60-palace.js` central block with great hall and loggia, two wings
- `70-grounds.js` terrace, forecourt, double stair, parterre, quay, tempietto
- `75-portal.js` the two stone doorways: to Amagasa Street in the archway
  under the stair landing, and to Hainmoor in the middle of the tempietto.
  Their looks (one door shader, coloured for each), the links they follow
  (`PORTALS`), and the label that names the destination
- `80-plants.js` instanced plants
- `85-visitors.js` other people from the network: the palace's figure, and
  what the shared `client/wwwad-visitors.js` needs to know about the palace
- `90-player.js` what the shared walking code needs (places, the ground
  rule), then the frame loop, resolution tuner, start-up and debug hooks

## Hainmoor, file by file

A rise on a moor in fog: a henge on the crown, a barrow to the east, a ring
of small stones 72 m out. Test flag `window.__HAINMOOR_TEST__`; served on
port 8767. Stock three.js materials and lights (one hemisphere light, one
weak directional, no shadows), no post-processing.

- `00-core.js` renderer, quality settings, helpers, the fog (copied helpers)
- `10-textures.js` painted grass, stone and tussock textures; materials
- `30-builders.js` batching, `colliders`, `floors`, and `megalith()`, which
  makes every stone from a rounded, roughened box
- `40-terrain.js` the height function (the rise, and the barrow's mound),
  the ground mesh, and the instanced tussocks that sway
- `50-sky.js` the dome, the lights, and `fogFrame()`
- `60-stones.js` henge, barrow (front, passage, chamber), ring stones
- `75-portals.js` both portals: the palace in the arch of the great
  trilithon, the street in the doorway at the end of the barrow
- `85-visitors.js` other people: a cloaked figure carrying a lantern, and
  what the shared `client/wwwad-visitors.js` needs to know about the moor
- `90-player.js` as the palace's, with the moor's ground rule and edge,
  plus wind sound

Things to know before editing it:

- **The fog is the edge.** Density is set every frame by `fogFrame()`. Past
  the ring of stones (`RING`) it thickens; at `EDGE` (86 m) `tryMove`
  refuses any step that goes further out. There is no wall.
- **The ground is `terrainHeight`, everywhere.** Unlike the palace, where
  floors replace the terrain, here `groundAt` takes the highest of the land
  and any floor that a step could reach. That is what lets a visitor walk
  over the barrow's mound and also along the passage beneath it. A place
  under the mound carries a sixth value in `PLACES`: the height to look for
  the floor below.
- **Inside the barrow nothing is lit by the lights.** Its stones use an
  unlit material and carry their light in vertex colours, set once by
  `caveLight()`: daylight fading from the door, neon from the far end.
  Colliders there stop at head height so that they do not catch someone
  walking over the mound above.
- **Custom shaders mix the fog in themselves** (the sky, the portals, the
  lantern glows), using `fogNow` and `FOG_SEEN`, and write screen colours
  directly. A lantern's glow is fogged less than its bearer, on purpose.
- **The portal pictures are copies** of the two that the street and the
  palace show of each other. Remake them there and copy them across.
- Stone shapes come from a seed passed to `megalith()`; the ring stones and
  tussocks from their own seeded random streams. Changing a seed or a count
  moves things, so re-run `walk.json` afterwards.

## Amagasa Street, file by file

- `00-core.js` renderer, quality settings (`Q`), fog, camera, seeded random
- `10-paint.js` sign atlas; Japanese signage with a Latin fallback (`HAS_JP`)
- `12-surfaces.js` surface textures, facade painter, shop-front atlas
- `20-bake.js` the lighting model and shaders; `colliders`, `floors`
- `30-kit.js` the building kit: quads, boxes, signs, cables, holograms
- `40-city.js` street grid, buildings, towers; calls the place builders
- `45-places.js` avenue and maglev viaduct, noodle bar, arcade, shrine alley,
  drinking alley, catwalk, plaza
- `46-future.js` rooftop clutter, skybridges, market, holograms
- `47-people.js` the instanced figure a visitor is drawn as (the street has
  no people of its own)
- `48-flyers.js` drones and a patrol craft with searchlights
- `49-portal.js` the two gates of hard light: to the palace at the north
  end of the catwalk, and to Hainmoor across the dead end of the drinking
  alley. `GATES` holds each one's position, the way it faces, its colours
  and its link; one set of code draws both, and names the destination as
  the visitor comes up
- `50-fx.js` sky, wet ground, rain, steam, train, koi, big screen, post chain
- `60-visitors.js` other people from the network: what the shared
  `client/wwwad-visitors.js` needs to know about the street, with the hooks
  that stop walking while the chat box is open (the figure is in
  `47-people.js`)
- `90-player.js` what the shared walking code needs (places, the ground
  rule), then sound, quality tuner, frame loop, start-up and debug hooks

Things to know before editing the street:

- **There are no lights.** Each sign, window and lantern calls
  `lamp(x, y, z, colour, power, reach)`. When geometry is merged, `lightAt`
  bakes those lamps into vertex colours. Adding a bright thing without a
  lamp leaves its surroundings dark; adding geometry after `flushBatches()`
  leaves it unlit.
- **Layout is seeded random** (`rand`, seed 20261207). Adding or removing a
  call that draws from it re-rolls everything placed afterwards. After any
  such change, re-run the route tests and look at every Place.
- **Layer 1 is detail** that the wet-street mirror skips.
- **The page tunes itself.** `giveUp()` sheds quality in steps when frames
  are slow: pixel ratio, MSAA, FXAA, mirror refresh rate, bloom.
- **Fallbacks exist** for no float render targets, no Japanese font, and
  WebGL or the library failing to load (`window.__fail`).
- The koi path and the drone loops are hand-tuned to avoid
  each other and the signs.

## Other visitors

The code is `client/wwwad-visitors.js`, shared by the three scenes; each
scene supplies only its figure (a function that draws a list of people).

The page carries a `<meta name="wwwad-server" content="ws">` tag: the
address of this site's server, relative to the page. On load the client
opens a WebSocket there. What follows depends on whether anything answers.

- **No server** (a static copy of the page, a file opened from disk, the
  server down): after three tries the client stops. No name box, no chat,
  nobody else. The scene is exactly as it is single-player.
- **A server answers**: the visitor walks in as a watcher (decision 19 in
  the design note). They see the denizens as figures named "Denizen 21"
  and the like, and "…" where something is said. A button beside the
  chat lines says "Sign in with Google", which sends the browser to the
  site's server and so to Google and back; then "Join in", which
  opens a panel with a name box and six colours
  (for an umbrella on the street, a parasol at the palace, a lantern on
  the moor). Joining sends `hello` and makes them a denizen, with a Chat
  button and, when there are any, the number of watchers beside it.
  After that, while they stay signed in, opening the page makes them a
  denizen at once. A "You" button beside Chat reopens the panel, to
  change name or colour or to sign out.
  The panel is each page's `#who` element, which the shared code moves
  into the chat box.

While a server answers:

- Each other visitor is a figure from a pool of 32 spares. On the street
  (`buildPeople` in `47-people.js`) it is a hooded figure under a
  hard-light umbrella of their colour, visor lit to match. At the palace
  (`buildVisitors` in `85-visitors.js`) it is a figure in a long linen
  coat under a parasol of their colour, lit by the scene's sun, with a
  patch of shade at its feet; it casts no real shadow, because the palace
  draws its shadow map once. On the moor it is a hooded,
  cloaked figure holding out a lantern of their colour, whose glow is drawn
  to show through the fog from further off than the figure does. In all
  three, visitors are not colliders and draw
  nothing from the seeded random, so layout and walking routes are the
  same with or without them.
- Their name is an HTML label placed over their head every frame, with what
  they last said shown above it for seven seconds. Labels are not hidden by
  walls; they fade out between 25 m and 45 m. A label is scaled as if its
  lettering were 13 cm high where the figure stands, so it keeps its size
  against the figure at any window size, within limits (0.8 to 2.6 times
  its CSS size) that keep it readable far off and modest close up.
- Chat is a button and the last few lines, bottom left. Enter or T opens the
  text box on a keyboard; the button does on a phone. Sending closes it
  again so that the keys, or the thumbs, go back to walking.
- An arrival steps up to a metre aside from the exact spot, so that two
  people arriving at one place do not stand inside each other.
- If the server goes away, everyone vanishes and the chat goes; walking
  carries on. The client keeps trying and rejoins without a reload.

The test flag accepts `server`: a WebSocket URL to use instead of the meta
tag, or `false` for none.

## Tests

Tests drive a headless Chromium with software WebGL through Playwright.
They intercept the jsDelivr requests and serve three.js from `node_modules`,
and serve `dist/index.html` at a fake origin. The one thing they fetch from
the network is the pages' web fonts from Google Fonts, so that the interface
is checked as visitors see it. Set `NO_FONTS=1` to block those requests and
exercise the fallback fonts; the tests then need no network at all.
Set `CHROME_PATH` to use an installed Chrome instead of Playwright's own.

`npm test` builds and then runs all of them, one after another, along with
the server's and the client's own tests. To run one alone, from the repo
root after `npm run build`:

```
node test/presence.cjs                         # two browsers and the real server: presence and chat on the street
node test/presence.cjs palazzo                 # the same at the palace (thinned out: two software-rendered palaces are slow)
node test/presence.cjs hainmoor                # the same on the moor
node test/portal.cjs                           # three servers, one browser: through every portal
node test/prod.cjs amagasa desktop             # the page as published, real input, no server
node test/prod.cjs amagasa touch
node test/live.cjs amagasa desktop             # frame loop, input, places
node test/live.cjs amagasa touch
node test/shot.cjs amagasa routes.json         # walking routes, from scenes/amagasa/test/
node test/shot.cjs amagasa routes2.json
node test/shot.cjs palazzo walk.json
node test/shot.cjs hainmoor walk.json
node test/robust.cjs                           # the street only: resize, fallbacks, quality tuner
node test/fail.cjs <scene>                     # failure messages (see below)
```

`prod.cjs`, `live.cjs` and `shot.cjs` take the scene's name first and work
the same for all three. What the browser tests share (the list of scenes
and their test flags, starting a browser, serving a page without the
network, collecting errors) is in `test/scenes.cjs`. Each scene's own
folder `scenes/<name>/test/` holds only its walking routes.

`fail.cjs` checks what a page says when three.js does not arrive or there
is no WebGL: each scene must say that the 3D view could not start, and
why, on the boot log, and leave the log up.

`test/presence.cjs` starts the Python server, which serves the built street,
and opens it in two browsers: one desktop-sized with keyboard and mouse,
one phone-sized with touch. It checks watching (what a watcher is and is
not shown), joining in, moving, the name labels, chat from each kind of
device, a Places jump, leaving, and the server
stopping and coming back. The other street tests run with no server, so
they also show that the page works alone.

Every script exits with code 1 if a check fails. The scripts check behaviour
(modes, movement, pointer lock, sizes, messages, where a walk ends); none of
them judges how the scene looks.

`shot.cjs` takes the scene's name and a JSON spec, as a file or inline: viewport (`w`, `h`, `dpr`,
`touch`, `mobile`), a test config (`cfg`), `shots` to save as images, and
`eval` entries to run in the page. An entry is a JS string, or
`{js, expect}` to assert on the result; numbers match within `tol` (default
0.15). `RECORD=1` with a spec file rewrites its expectations from what the
page does now. Screenshots go to `scenes/<name>/shots/`. Read a few of the
existing specs and the top of `shot.cjs` before writing new ones.

Software rendering runs at a few frames per second. It proves that the page
works; it says nothing about speed on a real GPU.

## What was and was not verified

- Shown by test in headless Chrome: both pages load without errors at
  desktop and phone sizes; every Place is a valid standing spot; the walking
  routes behave; keyboard, mouse and touch input work; the street's quality
  ladder, fallbacks and failure messages work.
- Reported by Giles on his phone: both scenes run well.
- After the move into this repo, the test rigs were made portable. On
  7 December 2026 every command listed above was re-run
  with Playwright's Chromium, web fonts and a Japanese system font. All ran to completion with
  no page errors, and the output was read by eye.
- The tests now assert, and `npm test` passed in full on that date. The
  route expectations are a recording of what each scene did then. For the
  palace they agree with the intent written in each route's label. For the
  street nothing states the intent, so they guard against change but do not
  prove that every blocked leg was meant to be blocked.
- The street's signage depends on a Japanese font installed on the device
  (`HAS_JP`), not on the web fonts. The test machine needs one for the
  Japanese signs to be drawn; pass `"cfg": {"noJP": true}` to `shot.cjs` to
  see the Latin wording instead.
- On narrow phones the title used to sit under the buttons (the street's
  Latin name-plate below about 480 px, the palace title below about 380 px).
  It now drops below them. Shown by screenshots at 320, 360 and 390 px.
- Presence and chat (added 7 December 2026) are shown by test in headless
  Chromium. Giles also tried them himself on 8 December 2026, with two
  sessions in desktop Chrome and one in Brave on his phone, each with its
  own name and colour: chat, seeing the other sessions and walking
  between sites worked, and the chat box sat above the phone's on-screen
  keyboard. On 10 December 2026 the first other person, a friend, joined
  on the deployed sites and Giles showed him round; his device and
  browser are not recorded. Not yet tried, as far as is known: any
  browser not built on Chromium, and more than two visitors in a browser
  test at once.
- iPhones (10 December 2026): a friend found that a downward drag on the
  view was taken by the browser as a gesture of its own, so she could not
  walk backwards. The walking library now refuses touch events on the
  view to the browser, and the pages turn off overscroll. A test shows the
  events are refused in headless Chromium, and she confirmed the same day
  that it cured it on her iPhone. Nothing here can run iOS, so her phone
  is the only check there is. Which browser she used is not recorded.
- Hainmoor (8 December 2026) is shown by test in headless Chromium only:
  it loads at desktop and phone sizes, its routes behave as their labels
  say, both portals take their links, and two browsers see each other. Its
  animation (grass, fog, motes, flicker) and its wind sound have not been
  seen or heard by anyone; only stills were looked at.
- Watchers and denizens (decision 19) are shown by test in headless
  Chromium, and Giles tried them himself on 8 December 2026 with two
  desktop windows and his phone.
- The devices Giles tries things on, for when something is measured:
  - Desktop: a Linux PC with an Intel Core i7-13700KF (16 cores), 64 GB
    of DDR5-6000 memory, a GeForce RTX 3090 (24 GB), an NVMe drive and
    10 Gb/s wired Ethernet. Browser: Chrome.
  - Phone: a Samsung Galaxy Z Fold 6. Browser: Brave.
  Both are fast devices: a scene that runs well on them may not on a
  modest laptop or an older phone.
  Planned: Giles has an older phone to try later, and once a site is
  deployed his wife will try it on an iPhone. That will be the first
  check in a browser not built on Chromium.
- Never measured: frame rate on any particular device, or how many
  watchers and denizens a server can carry.
