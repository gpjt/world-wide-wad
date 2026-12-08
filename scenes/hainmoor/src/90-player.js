

// ===========================================================================
// Walking: a first-person body with a radius, a step height and a dislike of drops.
// A copy of the palace's (scenes/palazzo/src/90-player.js); what differs is the
// ground (there is land everywhere, and an edge in the fog), the places, sound,
// and the frame's own business.
// ===========================================================================

const BODY = 0.38, STEP = 0.5, DROP = 0.95, EYE = 1.68;
const P = { x: 0, z: 40, gy: 0, y: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, bob: 0 };

function resolve(x, z, y) {                              // push the body out of anything solid at its height
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.y1 < y + 0.3 || c.y0 > y + 1.75) continue;
      if (c.r !== undefined) {
        const dx = x - c.cx, dz = z - c.cz, R = c.r + BODY, d2 = dx * dx + dz * dz;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 1e-4; x = c.cx + dx / d * R; z = c.cz + dz / d * R; }
        continue;
      }
      if (x < c.x0 - BODY || x > c.x1 + BODY || z < c.z0 - BODY || z > c.z1 + BODY) continue;
      const nx = clamp(x, c.x0, c.x1), nz = clamp(z, c.z0, c.z1), dx = x - nx, dz = z - nz, d2 = dx * dx + dz * dz;
      if (d2 >= BODY * BODY) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); x = nx + dx / d * BODY; z = nz + dz / d * BODY; }
      else {                                             // centre is inside the box: leave by the nearest face
        const a = x - c.x0, b = c.x1 - x, e = z - c.z0, f = c.z1 - z, m = Math.min(a, b, e, f);
        if (m === a) x = c.x0 - BODY; else if (m === b) x = c.x1 + BODY; else if (m === e) z = c.z0 - BODY; else z = c.z1 + BODY;
      }
    }
  }
  return [x, z];
}
function groundAt(x, z, y) {                             // highest ground or floor underfoot that a step could reach: on the barrow that is the mound, inside it the passage floor
  const land = terrainHeight(x, z); let best = land <= y + STEP ? land : -Infinity;
  for (let i = 0; i < floors.length; i++) {
    const f = floors[i];
    if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1 || (f.in && !f.in(x, z))) continue;
    const h = typeof f.y === 'number' ? f.y : f.y(x, z);
    if (h <= y + STEP && h > best) best = h;
  }
  return best === -Infinity ? land : best;
}
function tryMove(dx, dz) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18)); dx /= n; dz /= n;
  for (let i = 0; i < n; i++) {
    for (const [mx, mz] of [[dx, dz], [dx, 0], [0, dz]]) {       // full step, else slide along one axis
      if (mx === 0 && mz === 0) continue;
      const [nx, nz] = resolve(P.x + mx, P.z + mz, P.gy), g = groundAt(nx, nz, P.gy);
      if (g - P.gy > STEP || P.gy - g > DROP) continue;
      const out = nx * nx + nz * nz; if (out > EDGE * EDGE && out > P.x * P.x + P.z * P.z) continue;       // far out in the fog there is no going further, only back
      P.x = nx; P.z = nz; P.gy = g; break;
    }
  }
}
function placeAt(x, z, yawDeg, pitchDeg = 0, under = 1e9) {       // under: a height to look for the floor beneath, for a spot inside the barrow
  P.x = x; P.z = z; P.gy = groundAt(x, z, under); P.y = P.gy; P.vx = P.vz = 0;
  P.yaw = yawDeg * PI / 180; P.pitch = pitchDeg * PI / 180;
}

// --- input --------------------------------------------------------------------------
const keys = new Set();
const input = { mx: 0, mz: 0, run: false, moved: false };
const stick = { id: -1, ox: 0, oy: 0, x: 0, y: 0 }, look = { id: -1, x: 0, y: 0, mouse: false, travel: 0 };
let mode = 'intro';                                      // 'intro' (drifting overview) or 'walk'
const $ = (id) => document.getElementById(id);

function bindInput() {
  addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (mode === 'walk' && net.present && !e.repeat && (e.code === 'Enter' || e.code === 'KeyT') && (e.target === canvas || e.target === document.body)) { e.preventDefault(); net.chat.open(); return; }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (e.code === 'Escape') closePlaces();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  const joy = $('joy'), knob = $('knob');
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'walk') return;
    canvas.focus({ preventScroll: true }); closePlaces();
    if (e.pointerType === 'mouse') {
      look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.mouse = true; look.travel = 0;
    } else if (e.clientX < innerWidth * 0.45 && stick.id < 0) {
      stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
      joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.classList.add('on'); knob.style.transform = 'translate(-50%,-50%)';
    } else if (look.id < 0) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.mouse = false; }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (mode !== 'walk') return;
    if (document.pointerLockElement === canvas) { turn(e.movementX, e.movementY, 0.0021); return; }
    if (e.pointerId === stick.id) {
      const R = 56; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      stick.x = dx / R; stick.y = dy / R; knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    } else if (e.pointerId === look.id) {
      look.travel += Math.abs(e.clientX - look.x) + Math.abs(e.clientY - look.y);
      turn(e.clientX - look.x, e.clientY - look.y, e.pointerType === 'mouse' ? 0.0032 : 0.0046); look.x = e.clientX; look.y = e.clientY;
    }
  });
  const up = (e) => {
    if (e.pointerId === stick.id) { stick.id = -1; stick.x = stick.y = 0; joy.classList.remove('on'); }
    if (e.pointerId === look.id) look.id = -1;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('click', () => {                 // a plain mouse click (not the end of a drag) captures the pointer for free looking; Esc lets go
    if (mode !== 'walk' || !look.mouse || look.travel > 6 || TEST || !canvas.requestPointerLock || document.pointerLockElement === canvas) return;
    try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) { /* frame may refuse */ }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
function turn(dx, dy, k) { P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -1.35, 1.35); input.moved = true; }

// --- places -------------------------------------------------------------------------
const PLACES = [   // name, x, z, heading (0 = north, 90 = west, 180 = south, 270 = east), pitch, and for a spot under a roof the height to find the floor below
  ['The moor', 0, 40, 0, 3], ['Henge', 0, 9, 0, 9], ['Barrow', 38.5, -17.2, 272, 1], ['Ring stones', -44, 49, 118, 0],
  ['Lariano gate', 0, -3.7, 180, 2],                       // inside the horseshoe with the great trilithon behind, as if having stepped out of its arch
  ['Barrow chamber', 56.2, -18, 90, 0, BY + 1],            // in the chamber with the street's doorway behind
];
let startPlace = 0;                                        // where Enter puts you: the first place, unless the page's link names another
function goTo(i) {
  const fade = $('fade'); fade.classList.add('on');
  setTimeout(() => {
    if (i < 0) { mode = 'intro'; document.body.dataset.mode = 'intro'; if (document.pointerLockElement) document.exitPointerLock(); net.leave(); }
    else { const p = PLACES[i]; placeAt(p[1], p[2], p[3], p[4], p[5]); standAside(); mode = 'walk'; document.body.dataset.mode = 'walk'; net.enter(); }
    resize(); fade.classList.remove('on');
  }, TEST ? 0 : 260);
  closePlaces();
}
function closePlaces() { const m = $('places'); if (m) { m.hidden = true; $('placesBtn').setAttribute('aria-expanded', 'false'); } }
function bindUI() {
  const menu = $('places');
  PLACES.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p[0]; b.addEventListener('click', () => goTo(i)); menu.appendChild(b); });
  const over = document.createElement('button'); over.type = 'button'; over.textContent = 'Overview from the fog'; over.className = 'alt'; over.addEventListener('click', () => goTo(-1)); menu.appendChild(over);
  $('placesBtn').addEventListener('click', () => { menu.hidden = !menu.hidden; $('placesBtn').setAttribute('aria-expanded', String(!menu.hidden)); });
  $('enter').addEventListener('click', () => { goTo(startPlace); canvas.focus({ preventScroll: true }); });
  const fs = $('fsBtn');
  if (!document.fullscreenEnabled) fs.hidden = true;
  const showFs = () => fs.setAttribute('aria-pressed', String(!!document.fullscreenElement)); showFs();      // the button stays lit while the page is full screen, however it got there or left
  document.addEventListener('fullscreenchange', showFs);
  // After a mouse click or a tap on one of these, give the keyboard back to the view. Otherwise the button keeps the focus, and the
  // browser rings it as soon as a walking key is pressed. Reached with Tab and pressed from the keyboard (detail 0), it keeps focus and its ring.
  $('soundBtn').addEventListener('click', toggleSound);
  for (const id of ['soundBtn', 'fsBtn']) $(id).addEventListener('click', (e) => { if (e.detail > 0) canvas.focus({ preventScroll: true }); });
  fs.addEventListener('click', () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* frame may refuse */ } });
  $('hint').textContent = TOUCH ? 'Left thumb walks, right thumb looks' : 'W A S D or arrows to walk, drag to look (or click to hold the view), Shift to hurry';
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
  const inside = mode === 'walk' && P.x > BARROW.face && P.gy < BY + 1 && Math.abs(P.z - BARROW.cz) < 3, deep = inside ? clamp((P.x - BARROW.face) / 6, 0, 1) : 0;
  audio.out.gain.setTargetAtTime((0.5 + 0.9 * blow) * (1 - 0.8 * deep), t, 0.3);
  audio.gust.frequency.setTargetAtTime((260 + 420 * blow) * (1 - 0.6 * deep), t, 0.3);
  audio.whistle.frequency.setTargetAtTime(620 + 420 * blow, t, 0.5); audio.thin.gain.setTargetAtTime(0.5 * blow * (1 - deep), t, 0.3);
}

// --- frame loop ------------------------------------------------------------------------
let lastT = 0, clock = 0, fpsEMA = 16.7, hintGone = false;
const tune = { on: true, t: -4, ceil: Infinity, ceilT: 0, lastDrop: 0, noGain: 0 };
function resize() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect >= 1.2 ? (mode === 'intro' ? 50 : 62) : clamp(2 * Math.atan(Math.tan(27.5 * PI / 180) / camera.aspect) * 180 / PI, 60, 84);   // keep the width of view on a tall phone
  camera.updateProjectionMatrix();
}
function update(dt) {
  clock += dt;
  for (const fn of animated) fn(clock, dt);
  soundFollows();

  if (mode === 'intro') {                                  // a slow walk round the henge at the edge of sight, looking in
    const a = REDUCED ? 0.5 : clock * 0.028 + 0.5, far = camera.aspect >= 1.2 ? 33 : 40;
    camera.position.set(Math.sin(a) * far, HY + 3.2 + Math.sin(a * 0.7) * 0.8, Math.cos(a) * far);
    camera.lookAt(0, HY + (camera.aspect >= 1.2 ? 4.2 : 2), 0);
    fogFrame();
    return;
  }
  let mx = stick.x, mz = -stick.y;
  if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
  if (keys.has('KeyD')) mx += 1;
  if (keys.has('KeyA')) mx -= 1;
  if (keys.has('ArrowLeft')) P.yaw += dt * 1.9;
  if (keys.has('ArrowRight')) P.yaw -= dt * 1.9;
  const mag = Math.hypot(mx, mz); if (mag > 1) { mx /= mag; mz /= mag; }
  const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(stick.x, stick.y) > 0.92;
  const speed = run ? 5.6 : 2.7, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  const tx = (-sy * mz + cy * mx) * speed, tz = (-cy * mz - sy * mx) * speed, k = 1 - Math.exp(-dt * 9);
  P.vx += (tx - P.vx) * k; P.vz += (tz - P.vz) * k;
  const before = P.x * 31 + P.z;
  if (Math.abs(P.vx) + Math.abs(P.vz) > 0.01) tryMove(P.vx * dt, P.vz * dt);
  const v = Math.hypot(P.vx, P.vz);
  if (P.x * 31 + P.z !== before) { P.bob += v * dt * 1.9; if (mag > 0.2) input.moved = true; }
  P.y += (P.gy - P.y) * (1 - Math.exp(-dt * 14));
  const bob = REDUCED ? 0 : Math.sin(P.bob * PI) * 0.028 * Math.min(1, v / 2.7);
  camera.position.set(P.x, P.y + EYE + bob, P.z);
  camera.rotation.set(P.pitch, P.yaw, 0);
  if (input.moved && !hintGone) { hintGone = true; $('hint').classList.add('gone'); }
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
  const status = $('status'), pause = () => new Promise((r) => (TEST ? r() : requestAnimationFrame(() => setTimeout(r, 0))));
  const stage = async (label, fn) => { status.textContent = label; await pause(); fn(); };
  resize();
  await stage('Quarrying', () => { buildTextures(); buildMaterials(); });
  await stage('Letting the grass grow', () => { buildTerrain(); buildSky(); });
  await stage('Raising the stones', () => { buildHenge(); buildRing(); });
  await stage('Heaping the barrow', () => { buildBarrow(); buildPortals(); });
  await stage('Waiting for the fog', () => { flushBatches(); buildVisitors(); });
  scene.updateMatrixWorld(true);
  bindInput(); bindUI(); net.bind();
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  document.body.dataset.ready = '1'; document.body.dataset.mode = 'intro';
  status.textContent = ''; $('enter').disabled = false;
  const arrival = wwwadArrival();                           // did the link that brought them here say where to appear, or who they are? (client/wwwad-links.js)
  startPlace = Math.max(0, PLACES.findIndex((p) => wwwadSlug(p[0]) === arrival.arrive));
  net.arrive(arrival);
  if (arrival.from) { goTo(startPlace); canvas.focus({ preventScroll: true }); }       // they walked here through a portal: no title card, straight in

  if (TEST) installDebug();
  if (!TEST || !TEST.manual) requestAnimationFrame((t) => { lastT = t; frame_(t); });
  window.__ready = true;
}

function installDebug() {                                  // hooks for the headless render harness; never set on the published page
  window.__dbg = {
    view(s) {
      if (s.ui !== undefined) document.body.dataset.ui = s.ui ? '1' : '0';
      if (s.place !== undefined) { const p = PLACES[s.place]; placeAt(p[1], p[2], s.yaw ?? p[3], s.pitch ?? p[4], p[5]); mode = 'walk'; document.body.dataset.mode = 'walk'; update(0.016); }
      else if (s.walk) { placeAt(s.walk[0], s.walk[1], s.yaw || 0, s.pitch || 0, s.under); mode = 'walk'; document.body.dataset.mode = 'walk'; update(0.016); }
      else if (s.intro !== undefined) { mode = 'intro'; document.body.dataset.mode = 'intro'; clock = s.intro; update(0); }
      else { mode = 'free'; camera.position.fromArray(s.pos); camera.lookAt(new THREE.Vector3().fromArray(s.look)); if (s.t !== undefined) clock = s.t; for (const fn of animated) fn(clock, 0); fogFrame(); }
      if (s.fov) { camera.fov = s.fov; camera.updateProjectionMatrix(); } else { resize(); if (mode === 'intro') update(0); }
      renderer.render(scene, camera);
      const r = renderer.info.render; return { calls: r.calls, tris: r.triangles, cam: camera.position.toArray().map((v) => +v.toFixed(1)) };
    },
    walk(from, to, speed = 2.7, under) {                   // drive the real controller in a straight line and report where it ends up
      placeAt(from[0], from[1], 0, 0, under); let steps = 0;
      for (; steps < 4000; steps++) { const dx = to[0] - P.x, dz = to[1] - P.z, d = Math.hypot(dx, dz); if (d < 0.25) break; const px = P.x, pz = P.z; tryMove(dx / d * speed / 60, dz / d * speed / 60); if (Math.hypot(P.x - px, P.z - pz) < 1e-4) break; }
      return { x: +P.x.toFixed(2), z: +P.z.toFixed(2), y: +P.gy.toFixed(2), reached: Math.hypot(to[0] - P.x, to[1] - P.z) < 0.3 };
    },
    stats: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, colliders: colliders.length, floors: floors.length, programs: renderer.info.programs.length }),
    P, PLACES, THREE, scene, camera, renderer, net, floorAt: groundAt, BY, terrainHeight, portalReset() { portalWays.leaving = null; delete window.__dbg.portalTaken; }, drawVisitors: (list) => drawVisitors(list),
    visitors: () => [...net.visitors.values()].map((v) => ({ id: v.id, name: v.name, colour: v.colour, at: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], target: v.person.p, shown: v.el.style.display !== 'none' })),
  };
}

main().catch((err) => {
  console.error(err);
  const s = $('status'); if (s) s.textContent = 'This device could not start the 3D view (' + (err && err.message ? err.message : 'WebGL error') + ').';
});
