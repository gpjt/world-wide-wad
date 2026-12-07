
// ===========================================================================
// Planting. Every plant is an instance of one of a few low-polygon shapes;
// vertex colours carry the shading inside each shape, instance colours the variety.
// ===========================================================================

const plants = { cypress: [], broadA: [], broadB: [], clump: [], clumpFar: [], pine: [], cone: [], ball: [], lemon: [], azalea: [], flower: [] };
const GREEN = new THREE.Color(0x4e7a3a);
const shade = (hex, v = 0.12) => { const c = new THREE.Color(hex); const k = 1 + (rand() - 0.5) * 2 * v; c.r *= k * (1 + (rand() - 0.5) * 0.1); c.g *= k; c.b *= k * (1 + (rand() - 0.5) * 0.1); return c; };

function cypress(x, y, z, h) {
  plants.cypress.push({ m: xform(x, y - 0.1, z, (h / 10) * rr(0.9, 1.1), rand() * TAU, h / 10), c: shade(0x2f4f30, 0.14) });
  collideCircle(x, z, 0.5, y, y + h);
}
function bigTree(x, y, z, s = 1, kind) {
  plants[kind || (rand() < 0.5 ? 'broadA' : 'broadB')].push({ m: xform(x, y - 0.15, z, s * rr(0.92, 1.08), rand() * TAU, s * rr(0.9, 1.12)), c: shade(pick([0x4e7a3a, 0x5a8540, 0x466f38, 0x648c44]), 0.12) });
  collideCircle(x, z, 0.42 * s, y, y + 4);
}
function pine(x, y, z, s = 1) { plants.pine.push({ m: xform(x, y - 0.2, z, s, rand() * TAU), c: shade(0x3f6a3a, 0.1) }); collideCircle(x, z, 0.4, y, y + 6); }
const topiaryCone = (x, y, z, s = 1) => plants.cone.push({ m: xform(x, y, z, s, rand() * TAU), c: shade(0x3f6c36, 0.07) });
const topiaryBall = (x, y, z, s = 1) => plants.ball.push({ m: xform(x, y, z, s, rand() * TAU), c: shade(0x44733a, 0.07) });
function lemonPot(x, y, z, s = 1) { pot(x, y, z, s); plants.lemon.push({ m: xform(x, y + 0.6 * s, z, s, rand() * TAU), c: shade(0x4d7c38, 0.08) }); }
const BLOOM = { warm: [0xd8506e, 0xee8a5c, 0xf2cf5e, 0xf3efe6, 0xcc4458], cool: [0x9484c6, 0xefeae0, 0x86a2d2, 0xcf8ab8, 0xbcaadc], rose: [0xe0667f, 0xf0a9b6, 0xf4ebe6, 0xc4405c, 0xea8e9a] };
const azalea = (x, y, z, s = 1) => plants.azalea.push({ m: xform(x, y - 0.05, z, s, rand() * TAU, s * rr(0.6, 0.8)), c: shade(pick([0xe0528a, 0xf3efe6, 0xc93f6e, 0xf08fb0, 0xd94a5a]), 0.06) });
function flowerPatch(x0, x1, z0, z1, y, palette = 'warm') {
  const cols = BLOOM[palette], step = TOUCH ? 0.5 : 0.56;
  for (let x = x0 + 0.3; x < x1 - 0.2; x += step) for (let z = z0 + 0.3; z < z1 - 0.2; z += step) {
    const band = Math.floor(((x - x0) * 0.7 + (z - z0) * 0.4 + noise2(x * 0.3, z * 0.3) * 1.4) / 1.6);
    const c = rand() < 0.16 ? shade(0x4f7d3a, 0.1) : shade(cols[((band % cols.length) + cols.length) % cols.length], 0.07);
    plants.flower.push({ m: xform(x + rr(-0.18, 0.18), y - 0.03, z + rr(-0.18, 0.18), rr(0.23, 0.34), rand() * TAU, rr(0.16, 0.3)), c });
  }
}

// --- shapes -------------------------------------------------------------------------
function paintGeo(geo, fn) {
  const p = geo.attributes.position, a = new Float32Array(p.count * 3), out = [1, 1, 1];
  for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), out, i); a[i * 3] = out[0]; a[i * 3 + 1] = out[1]; a[i * 3 + 2] = out[2]; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo;
}
function blob(r, detail, amp, sy, cx, cy, cz, seed) {     // lumpy ball of foliage, darker underneath
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amp * noise2(x * 1.3 / r * 1.7 + seed, (z + y * 0.7) * 1.3 / r * 1.7 - seed);
    p.setXYZ(i, x * k, y * k * sy, z * k);
    const l = Math.hypot(x, y, z) || 1; g.attributes.normal.setXYZ(i, x / l, y / l, z / l);      // smooth shading whatever the facet count
  }
  const tone = 0.9 + 0.2 * mulberry32(seed * 977 + 3)();
  paintGeo(g, (x, y, z, o) => { const t = 0.5 + 0.5 * y / (r * sy), v = (0.5 + 0.56 * t) * tone; o[0] = v * (0.94 + 0.1 * t); o[1] = v; o[2] = v * 0.9; });
  g.translate(cx, cy, cz); return g;
}
const TRUNK = [1.6, 0.42, 1.25];                           // vertex tint that turns leaf-green instance colour into bark
function trunk(r0, r1, h, x = 0, z = 0, lean = 0) {
  const g = new THREE.CylinderGeometry(r0, r1, h, 6).toNonIndexed(); g.translate(0, h / 2, 0); if (lean) g.rotateZ(lean); g.translate(x, 0, z);
  return paintGeo(g, (px, py, pz, o) => { o[0] = TRUNK[0]; o[1] = TRUNK[1]; o[2] = TRUNK[2]; });
}

function buildPlantShapes() {
  const S = {};
  { // Italian cypress, 10 m tall at scale 1
    const g = lathe([[0, 0.9], [0.52, 1.25], [0.84, 2.5], [0.92, 4.2], [0.8, 6.3], [0.56, 8.1], [0.28, 9.35], [0, 10.2]], 9), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.2 * noise2(Math.cos(a) * 1.6 + y * 0.55, Math.sin(a) * 1.6 - y * 0.35); p.setXYZ(i, x * k, y, z * k); }
    paintGeo(g, (x, y, z, o) => { const v = 0.6 + 0.4 * smoothstep(1, 9.5, y) + 0.1 * noise2(x * 3 + y, z * 3); o[0] = v; o[1] = v; o[2] = v * 0.95; });
    S.cypress = mergeGeometries([g, trunk(0.11, 0.16, 1.4)], false);
  }
  const broad = (spec, th, seed) => mergeGeometries([trunk(0.2, 0.32, th), ...spec.map((b, i) => blob(b[3], 1, 0.22, b[4] || 0.85, b[0], b[1], b[2], seed + i * 1.7))], false);
  S.broadA = broad([[0, 5.7, 0, 2.7], [1.7, 5.0, 0.6, 1.9], [-1.6, 5.2, -0.8, 2.0], [0.3, 7.1, -0.5, 1.8], [-0.4, 4.9, 1.8, 1.7]], 3.6, 1);
  S.broadB = broad([[0, 6.6, 0, 2.3, 1.05], [1.2, 5.3, -0.9, 1.7], [-1.3, 5.6, 0.7, 1.8], [0.2, 8.4, 0.3, 1.5, 1.0]], 4.2, 9);
  S.clump = blob(1, 1, 0.3, 0.72, 0, 0.45, 0, 21);                                               // distant woodland, one lump per crown
  S.clumpFar = blob(1, 0, 0.12, 0.72, 0, 0.45, 0, 23);
  S.pine = mergeGeometries([trunk(0.17, 0.3, 9.2, 0, 0, 0.05), blob(3.3, 1, 0.2, 0.36, -0.4, 9.7, 0, 31), blob(2.4, 1, 0.2, 0.4, 1.6, 9.2, 0.9, 33), blob(2.2, 1, 0.2, 0.4, -1.9, 9.3, -1.1, 35)], false);
  { const g = new THREE.ConeGeometry(0.62, 2.0, 10, 3).toNonIndexed().translate(0, 1.25, 0);
    paintGeo(g, (x, y, z, o) => { const v = 0.68 + 0.3 * smoothstep(0.3, 2.2, y) + 0.08 * noise2(x * 9 + y * 4, z * 9); o[0] = v; o[1] = v; o[2] = v * 0.92; });
    S.cone = mergeGeometries([g, trunk(0.06, 0.07, 0.3)], false); }
  S.ball = mergeGeometries([blob(0.78, 2, 0.05, 1, 0, 1.55, 0, 41), trunk(0.05, 0.07, 0.95)], false);
  { const parts = [blob(0.66, 2, 0.1, 0.95, 0, 0.75, 0, 51), trunk(0.035, 0.05, 0.3)], r = mulberry32(57);
    for (let i = 0; i < 13; i++) {                                                                 // lemons
      const a = r() * TAU, e = (r() * 0.9 - 0.25) * PI / 2, R = 0.64, f = blob(0.062, 0, 0, 1.25, Math.cos(a) * Math.cos(e) * R, 0.75 + Math.sin(e) * R * 0.95, Math.sin(a) * Math.cos(e) * R, 0);
      parts.push(paintGeo(f, (x, y, z, o) => { o[0] = 3.6; o[1] = 1.9; o[2] = 0.45; }));
    }
    S.lemon = mergeGeometries(parts, false); }
  { const g = blob(1, 1, 0.22, 0.7, 0, 0.5, 0, 61), c = g.attributes.color, r = mulberry32(67);
    for (let f = 0; f < c.count / 3; f++) if (r() < 0.3) for (let k = 0; k < 3; k++) c.setXYZ(f * 3 + k, 0.32, 0.5, 0.24);     // leaves showing through
    S.azalea = g; }
  S.flower = blob(1, TOUCH ? 0 : 1, 0.12, 1, 0, 0.5, 0, 71);                                       // rounder blooms where the GPU can afford them
  S.baluster = lathe([[0, 0], [0.078, 0], [0.078, 0.05], [0.045, 0.08], [0.05, 0.13], [0.088, 0.25], [0.092, 0.31], [0.07, 0.43], [0.04, 0.53], [0.036, 0.59], [0.062, 0.64], [0.062, 0.7], [0, 0.7]], 6);
  S.urn = lathe([[0, 0], [0.22, 0], [0.24, 0.05], [0.12, 0.1], [0.1, 0.2], [0.16, 0.28], [0.33, 0.42], [0.4, 0.6], [0.38, 0.74], [0.28, 0.84], [0.3, 0.9], [0.36, 0.95], [0.34, 1.0], [0.26, 0.97], [0, 0.94]], 12);
  S.pot = lathe([[0, 0], [0.27, 0], [0.3, 0.04], [0.36, 0.5], [0.42, 0.55], [0.42, 0.62], [0.36, 0.62], [0.33, 0.56], [0, 0.56]], 12);
  return S;
}

function instanced(geo, mat, list, o = {}) {
  if (!list.length) return null;
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((e, i) => { m.setMatrixAt(i, e.m || e); if (e.c) m.setColorAt(i, e.c); });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; if (o.detail) m.layers.set(1);
  m.frustumCulled = false; scene.add(m); return m;
}

function scatterTrees() {
  // Trees one can tell apart, on the promontory and the nearest mainland.
  let placed = 0;
  for (let t = 0; t < 12000 && placed < Q.nearTrees; t++) {
    const x = rr(-205, 205), z = rr(-345, 30);
    if (x > EST.x0 && x < EST.x1 && z > EST.z0 && z < EST.z1) continue;
    if ((x < -34 && z > -9) || (x > 34 && z > 5)) continue;                                      // leave the terrace its views up and down the lake
    const h = terrainHeight(x, z); if (h < 1.5) continue;
    if (rand() > 0.55 + 0.45 * noise2(x / 50 + 9, z / 50)) continue;
    const k = rand();
    if (k < 0.2) cypress(x, h, z, rr(8, 13)); else if (k < 0.29) pine(x, h, z, rr(0.85, 1.2)); else bigTree(x, h, z, rr(0.9, 1.6));
    placed++;
  }
  for (const [x, z, s] of [[-42, -26, 1.1], [41.5, -9, 1.0], [44, -40, 1.25], [-40.5, -52, 1.05]]) pine(x, terrainHeight(x, z), z, s);
  // Beyond that, woods are suggested with one lump per crown, close in tone to the ground beneath them.
  const greens = [0x35592f, 0x3c6436, 0x2f5230, 0x426a3a];
  for (let t = 0, n = 0; t < Q.midTrees * 30 && n < Q.midTrees; t++) {
    const a = rand() * TAU, r = Math.sqrt(lerp(150 * 150, 700 * 700, rand())), x = Math.cos(a) * r, z = Math.sin(a) * r - 60;
    if (Math.abs(x) < 208 && z > -348 && z < 60) continue;
    if (rand() < smoothstep(330, 700, r)) continue;                                              // thin out with distance instead of stopping at a line
    const h = terrainHeight(x, z); if (h < 2 || h > 330) continue;
    const s = rr(5.5, 9.5);
    plants.clump.push({ m: xform(x, h + s * 0.1, z, s, rand() * TAU, s * rr(0.9, 1.4)), c: shade(pick(greens), 0.1) }); n++;
  }
  for (let u = -900; u < 1900; u += rr(7, 13)) {                                                  // a fringe along the mainland shore, where trees show against the water
    const [x, z] = lakeXZ(u, shoreNear(u) - 6 - rand() * rand() * 70);
    if (Math.hypot(x, z + 60) < 560) continue;
    const h = terrainHeight(x, z); if (h < 1.8) continue;
    const s = rr(5, 8.5);
    plants.clumpFar.push({ m: xform(x, h + s * 0.1, z, s, rand() * TAU, s * rr(0.9, 1.4)), c: shade(pick(greens), 0.1) });
  }
}

function buildPlants() {
  const S = buildPlantShapes();
  const leaf = std({ vertexColors: true, roughness: 0.95 });
  const petal = std({ vertexColors: true, roughness: 0.85 });
  for (const k of ['cypress', 'broadA', 'broadB', 'pine']) instanced(S[k], leaf, plants[k]);
  instanced(S.clump, leaf, plants.clump, { cast: false });
  instanced(S.clumpFar, leaf, plants.clumpFar, { cast: false });
  for (const k of ['cone', 'ball', 'lemon']) instanced(S[k], leaf, plants[k], { detail: true });
  instanced(S.azalea, petal, plants.azalea, { detail: true });
  instanced(S.flower, petal, plants.flower, { detail: true, cast: false });
  instanced(S.baluster, M.stone, balusterXf, { detail: true });
  instanced(S.urn, M.stone, urnXf, { detail: true });
  instanced(S.pot, M.terracotta, potXf, { detail: true });
}
