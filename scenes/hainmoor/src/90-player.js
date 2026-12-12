// ===========================================================================
// Walking. The body, the input and the controls round the view are the shared
// code in walk/wwwad-walk.js; this file tells it about the moor, and
// runs the frame loop. There is land everywhere; floors lie under the barrow; and there is an edge in the fog.
// ===========================================================================

const $ = (id) => document.getElementById(id);

// --- places -------------------------------------------------------------------------
const PLACES = [   // name, x, z, heading (0 = north, 90 = west, 180 = south, 270 = east), pitch, and for a spot under a roof the height to find the floor below
  ['The moor', 0, 40, 0, 3], ['Henge', 0, 9, 0, 9], ['Barrow', 38.5, -17.2, 272, 1], ['Ring stones', -44, 49, 118, 0],
  ['Lariano gate', 0, -3.7, 180, 2],                       // inside the horseshoe with the great trilithon behind, as if having stepped out of its arch
  ['Barrow chamber', 56.2, -18, 90, 0, BY + 1],            // in the chamber with the street's doorway behind
  ['Nerathis gate', -3.9, -2.8, 234, 2],                   // inside the horseshoe with the lesser trilithon behind
];

const walker = wwwadWalk({
  view: canvas, camera, colliders, floors, reduced: REDUCED, test: !!TEST,
  body: { radius: 0.38, step: 0.5, drop: 0.95, eye: 1.68 }, speed: { walk: 2.7, run: 5.6 }, start: { x: 0, z: 40, yaw: 0 },
  ground: (x, z, y) => groundAt(x, z, y),
  refuse: (x, z) => { const out = x * x + z * z; return out > EDGE * EDGE && out > P.x * P.x + P.z * P.z; },       // far out in the fog there is no going further, only back
  places: PLACES,
  elements: { placesBtn: $('placesBtn'), places: $('places'), fsBtn: $('fsBtn'), hint: $('hint'), fade: $('fade'), joy: $('joy'), knob: $('knob') },
  alsoButtons: [$('soundBtn')],
  canChat: () => net.present, openChat: () => net.chat.open(),
  onPlace() { standAside(); net.enter(); },                 // step aside from anyone already there, and tell the server
  onMode() { resize(); },                                   // the overview and the walk have different fields of view
});
const { P, keys, placeAt, tryMove, resolve, goTo, closePlaces } = walker;
function groundAt(x, z, y) {                             // highest ground or floor underfoot that a step could reach: on the barrow that is the mound, inside it the passage floor
  const land = terrainHeight(x, z), best = Math.max(land <= y + walker.body.step ? land : -Infinity, walker.floorAt(x, z, y));
  return best === -Infinity ? land : best;
}

// --- sound: wind, made from noise; off until asked for, and shut out inside the barrow --------------------
let audio = null;
function toggleSound() {
  const btn = $('soundBtn');
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext; let ctx = null;
    try { ctx = AC ? new AC() : null; } catch (err) { ctx = null; }
    if (!ctx) { btn.hidden = true; return; }
    const n = ctx.sampleRate * 4, buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let last = 0; for (let i = 0; i < n; i++) { last = last * 0.985 + (Math.random() * 2 - 1) * 0.12; d[i] = last; } }       // brown-ish noise: more body than hiss
    const src = ctx.createBufferSource(), gust = ctx.createBiquadFilter(), whistle = ctx.createBiquadFilter(), thin = ctx.createGain(), out = ctx.createGain();
    src.buffer = buf; src.loop = true;
    gust.type = 'lowpass'; gust.frequency.value = 420; gust.Q.value = 0.6; whistle.type = 'bandpass'; whistle.frequency.value = 780; whistle.Q.value = 5; thin.gain.value = 0.5; out.gain.value = 0;
    src.connect(gust); gust.connect(out); src.connect(whistle); whistle.connect(thin); thin.connect(out); out.connect(ctx.destination); src.start();
    audio = { ctx, gust, whistle, thin, out, on: false };
  }
  audio.on = !audio.on;
  if (audio.on && audio.ctx.state !== 'running') { const r = audio.ctx.resume(); if (r && r.catch) r.catch(() => {}); }
  if (!audio.on) audio.out.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.25);
  btn.textContent = audio.on ? 'Sound on' : 'Sound off'; btn.setAttribute('aria-pressed', String(audio.on));
}
function soundFollows() {                                  // the wind comes and goes in gusts; under the mound it is a murmur from the door
  if (!audio || !audio.on) return;
  const t = audio.ctx.currentTime, blow = 0.5 + 0.3 * Math.sin(clock * 0.31) + 0.2 * Math.sin(clock * 0.83 + 1.7) * Math.sin(clock * 0.13);
  const inside = walker.mode === 'walk' && P.x > BARROW.face && P.gy < BY + 1 && Math.abs(P.z - BARROW.cz) < 3, deep = inside ? clamp((P.x - BARROW.face) / 6, 0, 1) : 0;
  audio.out.gain.setTargetAtTime((0.5 + 0.9 * blow) * (1 - 0.8 * deep), t, 0.3);
  audio.gust.frequency.setTargetAtTime((260 + 420 * blow) * (1 - 0.6 * deep), t, 0.3);
  audio.whistle.frequency.setTargetAtTime(620 + 420 * blow, t, 0.5); audio.thin.gain.setTargetAtTime(0.5 * blow * (1 - deep), t, 0.3);
}

// --- frame loop ------------------------------------------------------------------------
let lastT = 0, clock = 0, fpsEMA = 16.7;
const tune = { on: true, t: -4, ceil: Infinity, ceilT: 0, lastDrop: 0, noGain: 0 };
function resize() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect >= 1.2 ? (walker.mode === 'intro' ? 50 : 62) : clamp(2 * Math.atan(Math.tan(27.5 * PI / 180) / camera.aspect) * 180 / PI, 60, 84);   // keep the width of view on a tall phone
  camera.updateProjectionMatrix();
}
function update(dt) {
  clock += dt;
  for (const fn of animated) fn(clock, dt);
  soundFollows();

  if (walker.mode === 'intro') {                                  // an overview nobody reaches by walking: the test hooks use it, to remake the picture in another scene's portal. a slow walk round the henge at the edge of sight, looking in
    const a = REDUCED ? 0.5 : clock * 0.028 + 0.5, far = camera.aspect >= 1.2 ? 33 : 40;
    camera.position.set(Math.sin(a) * far, HY + 3.2 + Math.sin(a * 0.7) * 0.8, Math.cos(a) * far);
    camera.lookAt(0, HY + (camera.aspect >= 1.2 ? 4.2 : 2), 0);
    fogFrame();
    return;
  }
  if (walker.mode !== 'walk') return;
  walker.step(dt);
  fogFrame();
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
      if (fpsEMA > 25 && pixelRatio > min) {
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
    l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Karla:wght@400;600&display=swap';
    document.head.appendChild(l);
  }
  window.__boot('three.js loaded, WebGL context ok');
  const pause = () => new Promise((r) => (TEST ? r() : requestAnimationFrame(() => setTimeout(r, 0))));
  const stage = async (label, fn) => { window.__boot(label.toLowerCase() + ' ...'); await pause(); fn(); };
  resize();
  await stage('Quarrying', () => { buildTextures(); buildMaterials(); });
  await stage('Letting the grass grow', () => { buildTerrain(); buildSky(); });
  await stage('Raising the stones', () => { buildHenge(); buildRing(); });
  await stage('Heaping the barrow', () => { buildBarrow(); buildPortals(); });
  await stage('Waiting for the fog', () => { flushBatches(); buildVisitors(); });
  scene.updateMatrixWorld(true);
  $('soundBtn').addEventListener('click', toggleSound); walker.bind(); net.bind();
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
      if (s.place !== undefined) { const p = PLACES[s.place]; placeAt(p[1], p[2], s.yaw ?? p[3], s.pitch ?? p[4], p[5]); walker.setMode('walk'); update(0.016); }
      else if (s.walk) { placeAt(s.walk[0], s.walk[1], s.yaw || 0, s.pitch || 0, s.under); walker.setMode('walk'); update(0.016); }
      else if (s.intro !== undefined) { walker.setMode('intro'); clock = s.intro; update(0); }
      else { walker.mode = 'free'; camera.position.fromArray(s.pos); camera.lookAt(new THREE.Vector3().fromArray(s.look)); if (s.t !== undefined) clock = s.t; for (const fn of animated) fn(clock, 0); fogFrame(); }
      if (s.fov) { camera.fov = s.fov; camera.updateProjectionMatrix(); } else { resize(); if (walker.mode === 'intro') update(0); }
      renderer.render(scene, camera);
      const r = renderer.info.render; return { calls: r.calls, tris: r.triangles, cam: camera.position.toArray().map((v) => +v.toFixed(1)) };
    },
    walk: (from, to, speed, under) => walker.walkLine(from, to, speed, under),       // drive the real body in a straight line and report where it ends up
    stats: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, colliders: colliders.length, floors: floors.length, programs: renderer.info.programs.length }),
    P, PLACES, THREE, scene, camera, renderer, net, floorAt: groundAt, BY, terrainHeight, portalReset() { portalWays.leaving = null; delete window.__dbg.portalTaken; }, drawVisitors: (list) => drawVisitors(list),
    visitors: () => [...net.visitors.values()].map((v) => ({ id: v.id, name: v.name, colour: v.colour, at: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], target: v.person.p, shown: v.el.style.display !== 'none' })),
  };
}

main().catch((err) => { console.error(err); window.__fail(err && err.message ? err.message : 'WebGL error'); });
