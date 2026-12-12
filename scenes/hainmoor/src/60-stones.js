
// ===========================================================================
// The stones: the henge on the crown of the rise, the barrow to the east of it,
// the ring of small stones round everything, and a few that lie where they fell.
// ===========================================================================

// Set a stone made by megalith() in the ground at (x, z), turned by yaw, sunk a little. Returns the height of its foot.
function plant(mat, g, x, z, yaw, sink = 0.4, y = null) {
  if (yaw) g.rotateY(yaw);
  const foot = (y === null ? terrainHeight(x, z) : y) - sink;
  g.translate(x, foot, z); faceUV(g);
  if (mat === 'cave') caveLit(g);
  addGeo(mat, g); return foot;
}
// The dull patch at a stone's foot, where the grass is in its lee: a soft dark blot laid on the ground. rx, rz: half its size along and across the stone.
function shadeAt(x, z, rx, rz, yaw = 0) {
  const g = new THREE.PlaneGeometry(rx * 2, rz * 2, 4, 4).rotateX(-PI / 2).rotateY(yaw).translate(x, 0, z), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, terrainHeight(p.getX(i), p.getZ(i)) + 0.04);
  addGeo('shade', g, { d: true });
}
// A stone standing upright: w wide (along the way yaw turns the x axis), d thick, its top at height `top` above the ground it stands on.
function upright(x, z, yaw, w, d, top, seed, o = {}) {
  const ground = terrainHeight(x, z), g = megalith(w, top + 0.5, d, seed, o);
  plant(o.mat || 'stone', g, x, z, yaw, 0.5);
  const reach = Math.max(0, w / 2 - d / 2), n = Math.max(1, Math.ceil(reach / (d * 0.45)));
  for (let k = -n; k <= n; k++) { const t = (k / n) * reach; collideCircle(x + Math.cos(yaw) * t, z - Math.sin(yaw) * t, d * 0.5, ground - 1, ground + top); }
  shadeAt(x, z, w * 0.5 + 0.9, d * 0.5 + 0.9, yaw);
}
// A stone lying in the grass: len long (along yaw), w wide, t thick. It can be walked round, not over.
function fallen(x, z, yaw, len, w, t, seed, mat = 'mossy') {
  const ground = terrainHeight(x, z);
  plant(mat, megalith(len, t + 0.3, w, seed, { taper: 0.1, rough: 0.12 }), x, z, yaw, 0.3);
  const reach = Math.max(0, len / 2 - w / 2), n = Math.max(1, Math.ceil(reach / (w * 0.45)));
  for (let k = -n; k <= n; k++) { const s = (k / n) * reach; collideCircle(x + Math.cos(yaw) * s, z - Math.sin(yaw) * s, w * 0.5, ground - 1, ground + t); }
  shadeAt(x, z, len * 0.5 + 0.6, w * 0.5 + 0.6, yaw);
}
// A stone laid across the tops of others.
function lintel(x, z, yaw, len, y, seed, w = 1.1, t = 0.85) {
  plant('stone', megalith(len, t, w, seed, { taper: 0.05, rough: 0.07 }), x, z, yaw, 0, y);
}

const HENGE = { r: 15.5, n: 20, top: 4.3, inner: 7.2, gate: { w: 1.6, top: 6.3 }, sea: { deg: -54, w: 1.0, top: 5.3 } };     // gate: the great trilithon at the north of the horseshoe, whose arch is the way to the palace; sea: the lesser one at the north-west, the way to Nerathis
const HY = terrainHeight(0, 0);

function buildHenge() {
  const { r, n, top, inner } = HENGE, crown = terrainHeight(r, 0) + top;                     // lintels lie level, whatever the ground does
  // the outer circle: 20 places; three stones are gone, two have fallen, the rest stand, and some still carry their lintels
  const gone = [3, 9, 14], down = [8, 15], spans = [[19, 0], [0, 1], [1, 2], [5, 6], [6, 7], [11, 12], [17, 18], [18, 19]];
  const at = (i, rad = r) => { const a = ((i + 0.5) / n) * TAU; return [Math.sin(a) * rad, -Math.cos(a) * rad, -a]; };       // half a step round, so that the line from the way in to the gate passes between stones
  for (let i = 0; i < n; i++) {
    const [x, z, yaw] = at(i);
    if (gone.includes(i)) continue;
    if (down.includes(i)) { const [fx, fz] = at(i, r + 2.6); fallen(fx, fz, yaw + PI / 2 + (i % 2 ? 0.2 : -0.25), 4.4, 1.9, 0.75, 40 + i, 'stone'); continue; }
    const lone = !spans.some((s) => s.includes(i));
    upright(x, z, yaw, 2.0 + ((i * 7) % 5) * 0.09, 0.95 + ((i * 3) % 4) * 0.06, crown - terrainHeight(x, z) - (lone ? ((i * 5) % 3) * 0.22 : 0), 10 + i, { lean: lone ? (((i * 3) % 5) - 2) * 0.012 : 0 });
  }
  for (const [i, j] of spans) { const a = (((i + (j === 0 ? n : j)) / 2 + 0.5) / n) * TAU; lintel(Math.sin(a) * r, -Math.cos(a) * r, -a, 4.95, crown - 0.08, 70 + i); }

  // the horseshoe inside it: five trilithons, open to the south, the greatest at the north
  const tri = (deg, gap, high, seed, ruined) => {
    const a = deg * PI / 180, cx = Math.sin(a) * inner, cz = -Math.cos(a) * inner, yaw = -a, ux = Math.cos(yaw), uz = -Math.sin(yaw), off = gap / 2 + 1.0;
    const y = terrainHeight(cx, cz) + high;
    upright(cx - ux * off, cz - uz * off, yaw, 2.0, 1.15, y - terrainHeight(cx - ux * off, cz - uz * off), seed);
    if (ruined) {                                           // one upright down, and the lintel in the grass beside it
      fallen(cx + ux * (off + 0.6) + Math.sin(a) * 3.4, cz + uz * (off + 0.6) - Math.cos(a) * 3.4, yaw + PI / 2 + 0.15, 5.6, 2.0, 0.85, seed + 1, 'stone');
      fallen(cx + ux * 0.6 - Math.sin(a) * 2.6, cz + uz * 0.6 + Math.cos(a) * 2.6, yaw + 0.5, 4.6, 1.2, 0.7, seed + 2, 'stone');
      return;
    }
    upright(cx + ux * off, cz + uz * off, yaw, 2.0, 1.15, y - terrainHeight(cx + ux * off, cz + uz * off), seed + 1);
    lintel(cx, cz, yaw, gap + 4.3, y - 0.08, seed + 2, 1.3, 0.95);
  };
  tri(0, HENGE.gate.w, HENGE.gate.top, 100);
  tri(54, 1.0, 5.3, 110); tri(HENGE.sea.deg, HENGE.sea.w, HENGE.sea.top, 120); tri(110, 0.9, 5.0, 130); tri(-110, 0.9, 5.0, 140, true);

  fallen(-2.9, 0.6, 1.25, 3.4, 1.3, 0.42, 150, 'stone');                       // the flat stone near the middle, clear of the line from the way in to the gate
  upright(3.2, 29.5, 0.5, 1.7, 1.2, 3.5, 160, { lean: 0.09, taper: 0.3 });       // the outlier beside the way in, leaning toward the circle
}

// --- the barrow ---------------------------------------------------------------------
// Inside the mound nothing is lit by the scene's lights. Each surface is given its light here, once: grey day falling off from
// the door, and from the far end the colours of the street that the last doorway opens on.
function caveLight(x, y, z, nx, ny, nz, out) {
  const depth = Math.max(0, x - BARROW.face), day = 0.42 * Math.exp(-depth / 1.7) * (0.35 + 0.65 * Math.max(0, -nx));
  const sx = BARROW.end - 0.15 - x, sy = BY + 1.15 - y, sz = BARROW.cz - z, d2 = sx * sx + sy * sy + sz * sz, d = Math.sqrt(d2) || 1e-3;
  const neon = 0.62 * (0.12 + 0.88 * Math.max(0, (nx * sx + ny * sy + nz * sz) / d)) / (1 + d2 * 0.16);
  const m = smoothstep(0.35, 0.9, 0.5 + 0.5 * Math.sin((y - BY) * 0.9 + (z - BARROW.cz) * 1.1 + 0.6));       // mostly the pink of one sign, with the cyan of another across one side
  out[0] = 0.012 + day * 0.6 + neon * lerp(1.0, 0.1, m); out[1] = 0.012 + day * 0.64 + neon * lerp(0.13, 0.75, m); out[2] = 0.016 + day * 0.66 + neon * lerp(0.5, 1.0, m);
}
function caveLit(g, tint) {
  const p = g.attributes.position, nm = g.attributes.normal, col = new Float32Array(p.count * 3), c = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    caveLight(p.getX(i), p.getY(i), p.getZ(i), nm.getX(i), nm.getY(i), nm.getZ(i), c);
    col[i * 3] = c[0] * (tint ? tint[0] : 1); col[i * 3 + 1] = c[1] * (tint ? tint[1] : 1); col[i * 3 + 2] = c[2] * (tint ? tint[2] : 1);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}

function buildBarrow() {
  const { face, cz, hall, end } = BARROW, PW = 0.8, CW = 1.9, PH = 1.98, CH = 2.75;       // half-widths and heights of the passage and of the chamber
  // the front: a row of stones holding back the cut end of the mound, with the door in the middle under a lintel
  const row = [[-5.6, 1.5], [-4.15, 1.4], [-2.75, 1.4], [-1.45, 1.3], [1.45, 1.3], [2.8, 1.5], [4.2, 1.3], [5.55, 1.4]];
  row.forEach(([dz, w], i) => {
    const jamb = Math.abs(dz) < 2, top = jamb ? 2.75 : Math.max(1.0, moundHeight(face + 0.4, cz + dz) + 0.55 + (i % 3) * 0.14);
    upright(face - 0.42, cz + dz, PI / 2, w, 0.8, top, 200 + i, { taper: jamb ? 0.08 : 0.2 });
    slab('dark', face - 0.1, face + 0.3, BY - 0.2, BY + Math.min(top - 0.25, moundHeight(face + 0.3, cz + dz) + 0.1), Math.max(cz + dz - w / 2 - 0.1, dz > 0 ? cz + PW + 0.06 : -1e9), Math.min(cz + dz + w / 2 + 0.1, dz < 0 ? cz - PW - 0.06 : 1e9));       // the earth behind it
  });
  lintel(face - 0.38, cz, PI / 2, 3.5, BY + PH + 0.02, 210, 1.0, 0.75);
  slab('dark', face - 0.05, face + 0.3, BY + PH + 0.1, BY + moundHeight(face + 0.3, cz) + 0.05, cz - 0.9, cz + 0.9);
  collideBox(face - 0.9, face + 0.3, cz - 6.4, cz - PW, BY - 1, BY + 3.2); collideBox(face - 0.9, face + 0.3, cz + PW, cz + 6.4, BY - 1, BY + 3.2);

  // the passage and the chamber: upright slabs for walls, slabs laid across for a roof, trodden earth underfoot, and blackness in the gaps
  const wallStone = (x, z, yaw, w, h, seed) => plant('cave', megalith(w, h + 0.4, 0.5, seed, { taper: 0.07, rough: 0.12 }), x, z, yaw, 0.4, BY);
  for (let i = 0, x = face + 0.55; x < hall - 0.3; i++, x += 1.04) for (const s of [-1, 1]) wallStone(x, cz + s * (PW + 0.24), 0, 1.0 + ((i + (s > 0 ? 1 : 0)) % 3) * 0.05, PH + 0.1, 300 + i * 2 + s);
  for (let i = 0, x = hall + 0.62; x < end; i++, x += 1.06) for (const s of [-1, 1]) wallStone(x, cz + s * (CW + 0.24), 0, 1.04, CH + 0.1, 340 + i * 2 + s);
  for (const s of [-1, 1]) {
    wallStone(hall - 0.1, cz + s * (PW + (CW - PW) / 2 + 0.12), PI / 2, CW - PW + 0.3, CH + 0.1, 360 + s);                 // the shoulders where the passage opens out
    wallStone(end + 0.24, cz + s * (0.75 + (CW - 0.75) / 2 + 0.1), PI / 2, CW - 0.75 + 0.35, CH + 0.1, 364 + s);       // the end wall, either side of the last doorway
  }
  plant('cave', megalith(2.4, 0.7, 0.5, 368, { taper: 0.04 }), end + 0.24, cz, PI / 2, 0, BY + 2.12);                  // and the stone over it
  for (let i = 0, x = face + 0.75; x < hall; i++, x += 1.15) plant('cave', megalith(1.25, 0.5, 2.7, 370 + i, { taper: 0.04, rough: 0.06 }), x, cz, 0, 0, BY + PH + (i % 2) * 0.04);
  for (let i = 0, x = hall + 0.72; x < end + 0.3; i++, x += 1.42) plant('cave', megalith(1.55, 0.55, 4.9, 380 + i, { taper: 0.04, rough: 0.05 }), x, cz, 0, 0, BY + CH + (i % 2) * 0.05);
  const earth = (x0, x1, hw) => { const g = new THREE.PlaneGeometry(x1 - x0, hw * 2, Math.ceil((x1 - x0) * 2), Math.ceil(hw * 4)).rotateX(-PI / 2).translate((x0 + x1) / 2, BY + 0.03, cz); worldUV(g); addGeo('cave', caveLit(g, [0.8, 0.66, 0.52])); };
  earth(face - 0.05, hall, PW + 0.5); earth(hall, end + 0.3, CW + 0.5);
  for (const s of [-1, 1]) {                                                              // what shows between the stones
    slab('dark', face + 0.3, hall, BY - 0.1, BY + PH + 0.5, cz + s * (PW + 0.45) - 0.05, cz + s * (PW + 0.45) + 0.05);
    slab('dark', hall - 0.4, end + 0.6, BY - 0.1, BY + CH + 0.6, cz + s * (CW + 0.45) - 0.05, cz + s * (CW + 0.45) + 0.05);
  }
  slab('dark', hall - 0.45, end + 0.6, BY + CH + 0.5, BY + CH + 0.6, cz - CW - 0.5, cz + CW + 0.5);
  slab('dark', hall - 0.45, hall - 0.35, BY + PH + 0.3, BY + CH + 0.6, cz - CW - 0.5, cz + CW + 0.5);       // behind the shoulders of the chamber, over the passage's roof
  for (const s of [-1, 1]) slab('dark', hall - 0.45, hall - 0.35, BY - 0.1, BY + CH + 0.6, Math.min(cz + s * (PW + 0.42), cz + s * (CW + 0.5)), Math.max(cz + s * (PW + 0.42), cz + s * (CW + 0.5)));
  slab('dark', face + 0.3, hall, BY + PH + 0.45, BY + PH + 0.55, cz - PW - 0.5, cz + PW + 0.5);
  slab('dark', end + 0.55, end + 0.65, BY - 0.1, BY + CH + 0.6, cz - CW - 0.5, cz + CW + 0.5);

  floorRect(face - 0.05, end, cz - CW, cz + CW, BY + 0.03);
  // Colliders stop at head height, so that they do not catch someone walking over the mound above.
  for (const s of [-1, 1]) {
    collideBox(face, hall, Math.min(cz + s * PW, cz + s * (CW + 0.7)), Math.max(cz + s * PW, cz + s * (CW + 0.7)), BY - 1, BY + 1.9);
    collideBox(hall, end + 0.6, Math.min(cz + s * CW, cz + s * (CW + 0.7)), Math.max(cz + s * CW, cz + s * (CW + 0.7)), BY - 1, BY + 1.9);
  }
  collideBox(end, end + 0.6, cz - CW - 0.7, cz + CW + 0.7, BY - 1, BY + 1.9);
}

// The ring of small stones round the whole place, and a few strays on the moor.
function buildRing() {
  const r = mulberry32(72), n = 58;
  for (let i = 0; i < n; i++) {
    const a = (i + (r() - 0.5) * 0.5) / n * TAU, rad = RING + (r() - 0.5) * 3, x = Math.sin(a) * rad, z = Math.cos(a) * rad, w = 0.6 + r() * 0.45, h = 0.8 + r() * 0.8, d = 0.4 + r() * 0.25;
    plant('mossy', megalith(w, h + 0.3, d, 400 + i, { taper: 0.25, rough: 0.13, lean: (r() - 0.5) * 0.22 }), x, z, -a + (r() - 0.5) * 0.7, 0.3);
    collideCircle(x, z, Math.max(w, d) * 0.45, terrainHeight(x, z) - 1, terrainHeight(x, z) + h); shadeAt(x, z, w * 0.5 + 0.5, d * 0.5 + 0.5);
  }
  fallen(-31, 21, 0.7, 3.6, 1.5, 0.6, 450); fallen(22, -41, 2.1, 3.0, 1.4, 0.55, 451); fallen(-47, -22, 1.3, 4.1, 1.6, 0.6, 452); fallen(30, 44, 0.2, 2.6, 1.3, 0.5, 453);
  upright(-39, -44, 0.9, 1.4, 0.9, 2.3, 454, { lean: -0.12, taper: 0.3, mat: 'mossy' });
}
