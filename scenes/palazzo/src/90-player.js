// ===========================================================================
// Walking. The body, the input and the controls round the view are the shared
// code in walk/wwwad-walk.js; this file tells it about the palace, and
// runs the frame loop. It walks on floors, and on the land where there is no floor, but not into the lake.
// ===========================================================================

const $ = (id) => document.getElementById(id);

// --- places -------------------------------------------------------------------------
const PLACES = [   // name, x, z, heading (180 = out over the lake, smaller = toward the sun), pitch
  ['Terrace', 0, 3.5, 152, -3], ['Loggia', 0, -12.8, 180, -1], ['Great hall', 0, -27.2, 180, 0], ['Stair landing', 0, 12.6, 160, -6],
  ['Fountain garden', 0, 34.5, 0, 9], ['Quay', -1.5, 46.8, 143, -2], ['Tempietto', 26.6, 52.5, 118, 0], ['Forecourt', 0, -57, 180, 6],
  ['Amagasa door', 0, 18.5, 180, 2],                       // just outside the archway that leads to the street, as if having stepped out of it
  ['Hainmoor door', 28.3, 52.7, 0, 0],                     // in the tempietto with the door to the moor behind, facing the garden
  ['Nerathis door', 0, 48.8, 0, 0],                        // at the head of the water steps with the lake behind, facing the palace
];

const walker = wwwadWalk({
  view: canvas, camera, colliders, floors, reduced: REDUCED, test: !!TEST,
  body: { radius: 0.38, step: 0.5, drop: 0.95, eye: 1.68 }, speed: { walk: 2.7, run: 5.6 }, start: { x: 0, z: -2, yaw: PI },
  ground: (x, z, y) => groundAt(x, z, y),
  refuse: (x, z, g) => g < 0.12 && !(Math.abs(x) < 4 && z > 49.4 && z < 54.2),       // no wading into the lake, except down the quay's water steps, where the door to Nerathis stands
  places: PLACES,
  elements: { placesBtn: $('placesBtn'), places: $('places'), fsBtn: $('fsBtn'), hint: $('hint'), fade: $('fade'), joy: $('joy'), knob: $('knob') },
  canChat: () => net.present, openChat: () => net.chat.open(),
  onPlace() { standAside(); net.enter(); },                 // step aside from anyone already there, and tell the server
  onMode() { resize(); },                                   // the overview and the walk have different fields of view
});
const { P, keys, placeAt, tryMove, resolve, goTo, closePlaces } = walker;
function groundAt(x, z, y) {                             // highest floor underfoot that a step could reach; where there is no floor, the land
  const f = walker.floorAt(x, z, y);
  return f === -Infinity ? terrainHeight(x, z) : f;
}

// --- frame loop ------------------------------------------------------------------------
let lastT = 0, clock = 0, fpsEMA = 16.7;
const tune = { on: true, t: -4, ceil: Infinity, ceilT: 0, lastDrop: 0, noGain: 0 };
function resize() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect >= 1.2 ? (walker.mode === 'intro' ? 46 : 60) : clamp(2 * Math.atan(Math.tan(27.5 * PI / 180) / camera.aspect) * 180 / PI, 60, 84);   // keep the width of view on a tall phone
  camera.updateProjectionMatrix();
}
function update(dt) {
  clock += dt;
  skyUniforms.uTime.value = clock;
  water.material.uniforms.time.value = clock * 0.55;
  T.jet.offset.y = (clock * 0.9) % 1;
  for (const fn of animated) fn(clock, dt);

  if (walker.mode === 'intro') {                                  // an overview nobody reaches by walking: the test hooks use it, to remake the picture in another scene's portal. slow lateral drift over the water, looking back at the palace
    const a = REDUCED ? 0.35 : clock * 0.035 + 0.35;
    camera.position.set(Math.sin(a) * 62, 11 + Math.sin(a * 0.7) * 2, 118 + Math.cos(a) * 12);
    camera.lookAt(Math.sin(a) * 8, camera.aspect >= 1.2 ? 12.5 : 3, -8);
    return;
  }
  if (walker.mode !== 'walk') return;
  walker.step(dt);
  net.frame(dt);
  portalFrame();
}
function frame_(t) {
  const dt = Math.min(0.1, (t - lastT) / 1000 || 0.016); lastT = t;
  update(dt);
  renderer.render(scene, camera);
  // Trade resolution for smoothness on slower GPUs, and take it back when there is headroom.
  fpsEMA += (dt * 1000 - fpsEMA) * 0.05;
  if (tune.on) {
    tune.t += dt; tune.ceilT += dt;
    if (tune.t > 1.5) {
      tune.t = 0;
      const max = Math.min(window.devicePixelRatio || 1, Q.maxPixelRatio), min = Math.min(max, 0.85);
      if (tune.ceilT > 30) { tune.ceil *= 1.12; tune.ceilT = 0; }
      let next = pixelRatio;
      if (fpsEMA > 30 && pixelRatio <= min && mirrorEvery < 4) mirrorEvery *= 2;      // already at the lowest resolution: spend less on the reflection
      else if (fpsEMA > 25 && pixelRatio > min) {
        tune.noGain = tune.lastDrop && fpsEMA > tune.lastDrop - 1.5 ? tune.noGain + 1 : 0;
        if (tune.noGain >= 2) { tune.on = false; next = max; }          // fewer pixels did not help: the frame rate is capped elsewhere
        else { next = Math.max(min, pixelRatio * 0.85); tune.ceil = next; tune.ceilT = 0; tune.lastDrop = fpsEMA; }
      } else {
        tune.lastDrop = 0; tune.noGain = 0;
        if (fpsEMA < 18 && pixelRatio < Math.min(max, tune.ceil)) next = Math.min(max, tune.ceil, pixelRatio * 1.08);
      }
      if (next !== pixelRatio) { pixelRatio = next; renderer.setPixelRatio(pixelRatio); resize(); }
    }
  }
  requestAnimationFrame(frame_);
}

// --- assembly ----------------------------------------------------------------------------
async function main() {
  { // Web fonts are a nicety: fetch them without holding up the scene if their host is slow or unreachable.
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,500&family=Figtree:wght@400;600&display=swap';
    document.head.appendChild(l);
  }
  window.__boot('three.js loaded, WebGL context ok');
  const pause = () => new Promise((r) => (TEST ? r() : requestAnimationFrame(() => setTimeout(r, 0))));
  const stage = async (label, fn) => { window.__boot(label.toLowerCase() + ' ...'); await pause(); fn(); };
  resize();
  await stage('Mixing plaster and stone', () => { buildTextures(); buildMaterials(); });
  await stage('Raising the mountains', () => { buildTerrain(); buildVillages(); });
  await stage('Filling the lake', () => { buildSky(); buildWater(); });
  await stage('Building the palace', buildPalace);
  await stage('Laying out the gardens', () => { buildGrounds(); buildPortal(); scatterTrees(); });
  await stage('Planting', () => { flushBatches(); buildPlants(); buildVisitors(); });
  scene.updateMatrixWorld(true);
  renderer.shadowMap.needsUpdate = true;
  walker.bind(); net.bind();
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  const arrival = wwwadArrival();                           // did the link that brought them here say where to appear, or who they are? (client/wwwad-links.js)
  walker.startPlace = Math.max(0, PLACES.findIndex((p) => wwwadSlug(p[0]) === arrival.arrive));
  net.arrive(arrival);
  window.__boot('ready'); document.body.dataset.ready = '1';
  walker.land(walker.startPlace); canvas.focus({ preventScroll: true });       // straight in: there is no title card (decision 20 in the design note)
  if (net.returning) { const [x, y, z, yaw] = net.returning; placeAt(x, z, yaw * 180 / PI, 0, y + 1); }       // back from signing in: put them where they stood

  if (TEST) installDebug();
  if (!TEST || !TEST.manual) requestAnimationFrame((t) => { lastT = t; frame_(t); });
  window.__ready = true;
}

function installDebug() {                                  // hooks for the headless render harness; never set on the published page
  window.__dbg = {
    view(s) {
      if (s.ui !== undefined) document.body.dataset.ui = s.ui ? '1' : '0';
      if (s.place !== undefined) { const p = PLACES[s.place]; placeAt(p[1], p[2], s.yaw ?? p[3], s.pitch ?? p[4]); walker.setMode('walk'); update(0.016); }
      else if (s.walk) { placeAt(s.walk[0], s.walk[1], s.yaw || 0, s.pitch || 0); walker.setMode('walk'); update(0.016); }
      else if (s.intro !== undefined) { walker.setMode('intro'); clock = s.intro; update(0); }
      else { walker.mode = 'free'; camera.position.fromArray(s.pos); camera.lookAt(new THREE.Vector3().fromArray(s.look)); skyUniforms.uTime.value = 0; }
      if (s.fov) { camera.fov = s.fov; camera.updateProjectionMatrix(); } else { resize(); if (walker.mode === 'intro') update(0); }
      renderer.render(scene, camera);
      const r = renderer.info.render; return { calls: r.calls, tris: r.triangles, cam: camera.position.toArray().map((v) => +v.toFixed(1)) };
    },
    walk: (from, to, speed, under) => walker.walkLine(from, to, speed, under),       // drive the real body in a straight line and report where it ends up
    passTris() { water.visible = false; renderer.render(scene, camera); const main = renderer.info.render.triangles, calls = renderer.info.render.calls; water.visible = true; return { main, calls }; },
    stats: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, colliders: colliders.length, floors: floors.length, programs: renderer.info.programs.length }),
    P, PLACES, THREE, scene, camera, renderer, net, floorAt: groundAt, drawVisitors: (list) => drawVisitors(list),
    visitors: () => [...net.visitors.values()].map((v) => ({ id: v.id, name: v.name, colour: v.colour, at: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], target: v.person.p, shown: v.el.style.display !== 'none' })),
  };
}

main().catch((err) => { console.error(err); window.__fail(err && err.message ? err.message : 'WebGL error'); });
