
// ===========================================================================
// Grounds: upper terrace and forecourt, the double stair, the lower parterre,
// the quay with its water steps, and a small temple on a bastion in the lake.
// ===========================================================================

const animated = [];                                    // callbacks run every frame: (time, dt)

function parterre(x0, x1, z0, z1, y, o = {}) {          // clipped-box bed: hedge border, lawn, flowers within
  const hw = 0.6, hh = o.h || 0.55;
  slab('hedge', x0, x1, y, y + hh, z0, z0 + hw); slab('hedge', x0, x1, y, y + hh, z1 - hw, z1);
  slab('hedge', x0, x0 + hw, y, y + hh, z0 + hw, z1 - hw); slab('hedge', x1 - hw, x1, y, y + hh, z0 + hw, z1 - hw);
  slab('grass', x0 + hw, x1 - hw, y, y + 0.06, z0 + hw, z1 - hw, { n: true });
  collideBox(x0, x1, z0, z1, y, y + Math.max(hh, 0.6));
  const ix0 = x0 + (o.inset || 2.4), ix1 = x1 - (o.inset || 2.4), iz0 = z0 + (o.insetZ || 1.9), iz1 = z1 - (o.insetZ || 1.9);
  if (ix1 - ix0 > 1.5 && iz1 - iz0 > 1.2) {
    slab('soil', ix0, ix1, y + 0.06, y + 0.13, iz0, iz1, { n: true });
    flowerPatch(ix0, ix1, iz0, iz1, y + 0.13, o.palette);
  }
  for (const [cx, cz] of [[x0 + 1.25, z0 + 1.2], [x1 - 1.25, z0 + 1.2], [x0 + 1.25, z1 - 1.2], [x1 - 1.25, z1 - 1.2]]) topiaryCone(cx, y + 0.06, cz, o.cone || 1);
}

function buildFountain(cx, cz, y) {
  const P = (pts, seg, mat, o) => addGeo(mat, lathe(pts, seg).translate(cx, y, cz), o);
  P([[3.9, 0], [3.98, 0.1], [3.9, 0.5], [3.98, 0.56], [3.95, 0.66], [3.5, 0.66], [3.46, 0.56], [3.5, 0.48], [3.5, 0]], 44, 'stone');
  addGeo('pool', new THREE.CircleGeometry(3.5, 44).rotateX(-PI / 2).translate(cx, y + 0.44, cz), { n: true });
  P([[0, 0], [0.75, 0], [0.8, 0.12], [0.5, 0.2], [0.32, 0.5], [0.28, 1.1], [0.4, 1.3], [1.2, 1.5], [1.55, 1.62], [1.55, 1.68], [1.1, 1.62], [0.25, 1.5],
    [0.2, 1.9], [0.18, 2.3], [0.3, 2.42], [0.7, 2.55], [0.9, 2.62], [0.9, 2.67], [0.6, 2.62], [0.14, 2.52], [0.1, 2.95], [0.16, 3.05], [0.0, 3.2]], 22, 'stone', { d: true });
  collideCircle(cx, cz, 4.15, y, y + 3);
  const jets = new THREE.Group();
  const sheet = (r0, r1, yTop, yBot) => { const g = new THREE.CylinderGeometry(r0, r1, yTop - yBot, 28, 1, true).translate(cx, y + (yTop + yBot) / 2, cz); jets.add(new THREE.Mesh(g, M.jet)); };
  sheet(0.92, 1.05, 2.62, 1.66); sheet(1.57, 1.75, 1.63, 0.44); sheet(0.05, 0.11, 3.75, 3.15);
  jets.children.forEach((m) => { m.layers.set(1); m.renderOrder = 5; });
  scene.add(jets);
}

function buildBoat(cx, cz, yaw) {                       // a varnished launch of the kind the lake is known for
  const L = 7.4, B = 1.08, N = 18, hull = [], deck = [];
  const st = (i) => { const s = i / N, x = (s - 0.5) * L, b = B * (s < 0.5 ? 0.86 + 0.28 * s : Math.pow(Math.max(0, 1 - ((s - 0.5) / 0.5) ** 2.2), 0.8)), d = 0.52 + 0.2 * s * s; return { x, b, d }; };
  const quad = (arr, a, b, c, d) => arr.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < N; i++) {
    const p = st(i), q = st(i + 1);
    for (const sgn of [1, -1]) {
      const g0 = [p.x, p.d, sgn * p.b], g1 = [q.x, q.d, sgn * q.b], c0 = [p.x, 0.02, sgn * p.b * 0.82], c1 = [q.x, 0.02, sgn * q.b * 0.82], k0 = [p.x, -0.32, 0], k1 = [q.x, -0.32, 0];
      if (sgn > 0) { quad(hull, c0, c1, g1, g0); quad(hull, k0, k1, c1, c0); } else { quad(hull, c1, c0, g0, g1); quad(hull, k1, k0, c0, c1); }
    }
    quad(deck, [p.x, p.d, p.b], [q.x, q.d, q.b], [q.x, q.d, -q.b], [p.x, p.d, -p.b]);
  }
  const s0 = st(0); quad(hull, [s0.x, s0.d, s0.b], [s0.x, s0.d, -s0.b], [s0.x, 0.02, -s0.b * 0.82], [s0.x, 0.02, s0.b * 0.82]);   // transom
  const mk = (arr) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g; };
  const boat = new THREE.Group();
  const add = (g, m) => { const me = new THREE.Mesh(g, m); me.castShadow = true; me.receiveShadow = true; boat.add(me); return me; };
  add(mk(hull), M.mahogany); add(mk(deck), M.mahogany);
  const bx = (w, h, d, x, y, z, m) => add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), m);
  bx(2.6, 0.06, 1.5, -1.0, 0.6, 0, M.soil);                                                       // cockpit well
  bx(0.55, 0.34, 1.4, -0.3, 0.66, 0, M.cream); bx(0.55, 0.34, 1.4, -1.9, 0.66, 0, M.cream);       // bench seats
  bx(0.05, 0.42, 1.5, 0.45, 0.86, 0, M.iron);                                                     // windscreen frame
  bx(0.03, 0.9, 0.03, -3.55, 1.0, 0, M.iron); bx(0.02, 0.26, 0.4, -3.55, 1.3, 0.2, M.cream);     // staff and pennant
  boat.position.set(cx, 0.02, cz); boat.rotation.y = yaw; scene.add(boat);
  animated.push((t) => { boat.position.y = 0.02 + Math.sin(t * 0.9) * 0.025; boat.rotation.x = Math.sin(t * 0.7 + 1) * 0.02; });
  collideBox(cx - 4, cx + 4, cz - 1.3, cz + 1.3, -1, 2);
}

function buildSails() {                                 // a few dinghies out on the water
  for (const [x, z, yaw, k] of [[-170, 250, 0.4, 1], [130, 430, 2.2, 1.1], [-430, 690, 1.1, 1], [310, 880, 3.6, 1.2], [-60, 1250, 0.9, 1.1], [-720, 1420, 2.7, 1.2], [520, 520, 5.1, 0.9]]) {
    const tri = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...b], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals(); return g; };
    const g = mergeGeometries([new THREE.BoxGeometry(6.4, 0.9, 1.9).translate(0, 0.3, 0).toNonIndexed(),
      tri([0.2, 1.1, 0], [-2.9, 1.1, 0], [0.2, 9.6, 0]), tri([0.5, 1.1, 0], [3.1, 1.0, 0], [0.5, 7.6, 0])], false);
    g.rotateY(yaw); g.scale(k, k, k); g.translate(x, 0, z); addGeo('cream', g, { n: true });
  }
}

function buildGrounds() {
  const D = { d: true }, X = 34.6;

  // ---- the two platforms ----
  slab('wallstone', -X, X, -1.5, TY - 0.3, -62.6, 10.0);
  slab('gravel', -X, X, TY - 0.3, TY, -62.6, -14, { n: true });
  slab('paving', -X, X, TY - 0.3, TY, -14, 10.0, { n: true });
  slab('stone', -X - 0.1, X + 0.1, TY - 0.32, TY - 0.02, 9.9, 10.14);                             // coping over the retaining wall
  slab('stone', -X, X, GY, GY + 0.7, 10.0, 10.16, D);
  floorRect(-X, X, -62.6, 10.0, TY);
  slab('wallstone', -X, X, -4.5, GY - 0.2, 10.0, 49.4);
  slab('gravel', -X, X, GY - 0.2, GY, 10.0, 43.0, { n: true });
  slab('paving', -X - 0.08, X + 0.08, GY - 0.2, GY, 43.0, 49.5, { n: true });
  floorRect(-X, X, 10.0, 49.4, GY);
  collideBox(-X, X, 9.2, 10.0, GY - 1, TY - 0.1);                                                  // the retaining wall, seen from below

  // ---- stair landing with a grotto niche beneath ----
  slab('dark', -5, 5, GY - 0.2, TY - 0.3, 10, 12.8);
  const FG = frame(-5, GY, 14.4, '+z');
  FG.wall('wallstone', 0, 0, 10, TY - 0.3 - GY, 1.6, [{ u: 5, v: 0, w: 3.2, h: 3.9, arch: true }], { seg: 14 });
  FG.archRing('stone', 5, 2.3, 1.6, 1.86, 0, 0.1, D); FG.box('stone', 4.8, 5.2, 3.85, 4.4, 0, 0.16, D);
  slab('paving', -5.08, 5.08, TY - 0.3, TY, 10, 14.5, { n: true });
  floorRect(-5, 5, 10, 14.4, TY);
  collideBox(-5, 5, 10, 14.4, GY - 1, TY - 0.1);
  addGeo('stone', lathe([[0, 0], [0.95, 0], [1.0, 0.1], [0.9, 0.62], [1.0, 0.7], [0.82, 0.74], [0.78, 0.6], [0, 0.6]], 20).translate(0, GY, 13.25), D);  // wall basin
  addGeo('pool', new THREE.CircleGeometry(0.8, 20).rotateX(-PI / 2).translate(0, GY + 0.64, 13.25), { d: true, n: true });
  slab('stone', -0.22, 0.22, GY + 1.9, GY + 2.3, 12.8, 13.0, D);
  { const g = new THREE.PlaneGeometry(0.16, 1.45).translate(0, GY + 1.32, 13.02); const m = new THREE.Mesh(g, M.jet); m.layers.set(1); scene.add(m); }
  balustrade(-5, 14.2, 5, 14.2, TY, { bay: 2.5 });

  // ---- the two flights along the wall ----
  const F0 = frame(0, 0, 13.8, '+z');
  for (const sx of [-1, 1]) {
    const xa = sx < 0 ? -20 : 5, xb = xa + 15;
    stairs('stone', { x0: xa, x1: xb, z0: 10, z1: 13.4, yLow: GY, yHigh: TY, axis: 'x', up: -sx, n: 36, base: GY - 0.2 });
    const xl = sx * 20, xh = sx * 5, sh = new THREE.Shape();
    const pts = [[xl, GY - 0.2], [xh, GY - 0.2], [xh, TY + 0.12], [xl, GY + 0.12]]; if (sx > 0) pts.reverse();
    sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 4; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
    F0.extrude('wallstone', sh, -0.4, 0);
    balustrade(xl, 13.6, xh, 13.6, GY + 0.12, { y1: TY + 0.12, bay: 3.75 });
    balustrade(sx * 34.3, 9.8, sx * 5.2, 9.8, TY);                                                // terrace edge above
    balustrade(sx * 34.3, -13.8, sx * 34.3, 9.8, TY, { noEnd: true });                             // terrace flank, open to the water
    balustrade(sx * 34.3, 10.3, sx * 34.3, sx > 0 ? 59.3 : 49.1, GY, { noEnd: sx > 0 });           // lower garden flank
    urnOnPedestal(sx * 6.3, TY, 8.9, 1.2, 1.15);
    urnOnPedestal(sx * 11.3, TY, -8.6, 1.0, 1.0);
  }

  // ---- upper terrace: two lawns flanking the court in front of the loggia ----
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -31.5 : 14, x1 = x0 + 17.5;
    parterre(x0, x1, -10.5, 6.5, TY, { h: 0.45, inset: 5.2, insetZ: 5.0, palette: 'rose' });
    urnOnPedestal((x0 + x1) / 2, TY + 0.13, -2, 1.4, 1.3);
    for (const x of [8.2, 14, 19.8, 25.6, 31.4]) lemonPot(sx * x, TY, 8.95);
    // walls closing the forecourt and the passages beside the wings
    slab('stucco', sx * 34.3 - 0.2, sx * 34.3 + 0.2, TY, TY + 2.5, -62.5, -14, { solid: true });
    slab('stone', sx * 34.3 - 0.3, sx * 34.3 + 0.3, TY + 2.5, TY + 2.64, -62.6, -13.9);
    slab('stucco', sx < 0 ? -34.5 : 3.9, sx < 0 ? -3.9 : 34.5, TY, TY + 2.5, -62.5, -62.1, { solid: true });
    slab('stone', sx < 0 ? -34.6 : 3.9, sx < 0 ? -3.9 : 34.6, TY + 2.5, TY + 2.64, -62.6, -62.0);
    slab('stone', sx * 3.45 - 0.5, sx * 3.45 + 0.5, TY, TY + 3.5, -62.8, -61.8, { solid: true });   // gate pier
    slab('stone', sx * 3.45 - 0.6, sx * 3.45 + 0.6, TY + 3.5, TY + 3.68, -62.9, -61.7);
    urn(sx * 3.45, TY + 3.68, -62.3, 0.9);
    for (let z = -59; z <= -34; z += 5) cypress(sx * 32.0, TY, z, rr(9, 11.5));
  }
  // wrought-iron gate
  for (let x = -2.85; x <= 2.86; x += 0.19) slab('iron', x - 0.018, x + 0.018, TY + 0.08, TY + 2.7 + 0.5 * Math.cos(x / 2.95 * PI / 2), -62.32, -62.28, D);
  slab('iron', -2.95, 2.95, TY + 0.2, TY + 0.27, -62.33, -62.27, D); slab('iron', -2.95, 2.95, TY + 2.25, TY + 2.32, -62.33, -62.27, D);
  collideBox(-3, 3, -62.6, -62.0, TY, TY + 4);
  // forecourt: turning circle around a lawn with one great tree
  addGeo('grass', new THREE.CylinderGeometry(6.6, 6.6, 0.07, 40).translate(0, TY + 0.035, -47), { n: true });
  addGeo('hedge', worldUV(lathe([[6.5, 0], [7.15, 0], [7.15, 0.5], [7.0, 0.6], [6.65, 0.6], [6.5, 0.5], [6.5, 0]], 40).translate(0, TY, -47)));
  collideCircle(0, -47, 7.3, TY, TY + 1);
  urnOnPedestal(0, TY + 0.07, -47, 1.7, 1.5);
  for (let k = 0; k < 4; k++) topiaryBall(Math.cos(k * PI / 2 + PI / 4) * 3.9, TY + 0.07, -47 + Math.sin(k * PI / 2 + PI / 4) * 3.9, 0.9);

  // ---- lower garden ----
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -29.5 : 4.5, x1 = x0 + 25;
    parterre(x0, x1, 16.8, 23.3, GY, { palette: 'warm' });
    parterre(x0, x1, 31.7, 41, GY, { palette: 'cool', insetZ: 2.6 });
    topiaryBall((x0 + x1) / 2, GY + 0.13, 20.05, 1.0); topiaryBall((x0 + x1) / 2, GY + 0.13, 36.35, 1.25);
    for (const z of [17.6, 22.4, 32.6, 36.4, 40.2]) lemonPot(sx * 3.3, GY, z);
    for (const [x, z] of [[24.5, 11.6], [28.3, 11.6], [32.1, 11.6]]) cypress(sx * x, GY, z, rr(10.5, 12.5));
    cypress(sx * 32.2, GY, 41.6, 8.6);
    for (let k = 0; k < 16; k++) azalea(sx * rr(21.6, 33.4), GY, rr(10.5, 12.7), rr(0.55, 1.0));
  }
  buildFountain(0, 27.5, GY);
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; lemonPot(Math.cos(a) * 5.9, GY, 27.5 + Math.sin(a) * 5.9, 0.9); }

  // ---- quay, water steps, mooring ----
  balustrade(-34.3, 49.1, -4.4, 49.1, GY, { noStart: true }); balustrade(4.4, 49.1, 22.2, 49.1, GY);
  stairs('stone', { x0: -4, x1: 4, z0: 49.4, z1: 54.2, yLow: -1.0, yHigh: GY, axis: 'z', up: -1, n: 16, base: -4.5 });
  collideBox(-5, 5, 52.0, 55, -3, 3);
  for (const sx of [-1, 1]) {
    urnOnPedestal(sx * 4.4, GY, 49.1, 1.3, 1.0);
    for (const z of [53.4, 58.6]) {
      addGeo('wood', new THREE.CylinderGeometry(0.13, 0.15, 6.4, 8).translate(sx * 5.7, 0.2, z));
      addGeo('cream', new THREE.CylinderGeometry(0.16, 0.16, 0.5, 8).translate(sx * 5.7, 3.3, z), D);
    }
  }
  buildBoat(-10.6, 52.3, 0);
  buildSails();

  // ---- bastion and tempietto ----
  slab('wallstone', 22, X, -4.5, GY - 0.2, 49.4, 59.6);
  slab('paving', 21.92, X + 0.08, GY - 0.2, GY, 49.4, 59.68, { n: true });
  floorRect(22, X, 49.4, 59.6, GY);
  balustrade(22.2, 49.1, 22.2, 59.3, GY, { noStart: true, noEnd: true }); balustrade(22.2, 59.3, 34.3, 59.3, GY);
  {
    const cx = 28.3, cz = 54.4, base = GY + 0.45, H = 3.5;
    for (let i = 0; i < 3; i++) addGeo('stone', new THREE.CylinderGeometry(3.5 - i * 0.3, 3.5 - i * 0.3, 0.15, 36).translate(cx, GY + 0.075 + i * 0.15, cz));
    floors.push({ x0: cx - 3.6, x1: cx + 3.6, z0: cz - 3.6, z1: cz + 3.6, in: (x, z) => Math.hypot(x - cx, z - cz) < 3.5,
      y: (x, z) => GY + 0.45 * clamp((3.5 - Math.hypot(x - cx, z - cz)) / 0.6, 0, 1) });
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; column('stone', cx + Math.cos(a) * 2.45, base, cz + Math.sin(a) * 2.45, H, 0.2, { seg: 12 }); }
    addGeo('stone', lathe([[2.08, 0], [2.82, 0], [2.82, 0.3], [2.95, 0.36], [3.0, 0.58], [2.08, 0.58], [2.08, 0]], 36).translate(cx, base + H, cz));
    addGeo('ceiling', new THREE.CircleGeometry(2.3, 30).rotateX(PI / 2).translate(cx, base + H + 0.3, cz), { n: true });
    addGeo('lead', new THREE.SphereGeometry(2.78, 30, 10, 0, TAU, 0, PI / 2).scale(1, 0.82, 1).translate(cx, base + H + 0.58, cz));
    addGeo('gilt', lathe([[0, 0], [0.16, 0], [0.1, 0.12], [0.22, 0.3], [0.1, 0.5], [0.03, 0.62], [0, 1.0]], 10).translate(cx, base + H + 0.58 + 2.24, cz), D);
  }
}
