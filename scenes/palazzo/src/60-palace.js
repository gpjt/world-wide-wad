
// ===========================================================================
// The palace: a three-storey central block with a great hall and an arcaded
// loggia toward the lake, flanked by two lower wings.
// ===========================================================================

function buildPalace() {
  const D = { d: true };
  const F1 = 6.2, HALL = 11.4, TOP = 14.0;            // storey line, hall ceiling and cornice line above the palace floor

  // ---- central block: x -12..12, z -30..-14 ----
  slab('stone', -12.25, 12.25, TY - 0.2, PY - 0.02, -30.25, -13.75);
  const bays = [4, 8, 12, 16, 20];
  const southOps = [], northOps = [];
  for (const u of bays) {
    southOps.push({ u, v: 0, w: 2.4, h: 4.9, arch: true }, { u, v: 6.5, w: 1.7, h: 3.5, k: 'nobile' }, { u, v: 11.95, w: 1.25, h: 1.2, k: 'attic' });
    if (u === 12) northOps.push({ u, v: 0, w: 2.8, h: 5.3, arch: true });
    else northOps.push({ u, v: 1.3, w: 1.6, h: 3.4, arch: true, k: 'ground' });
    northOps.push({ u, v: 6.9, w: 1.6, h: 3.1, k: 'nobile' }, { u, v: 11.95, w: 1.25, h: 1.2, k: 'attic' });
  }
  const FS = frame(-12, PY, -14, '+z'), FN = frame(12, PY, -30, '-z'), FE = frame(12, PY, -14, '+x'), FW = frame(-12, PY, -30, '-x');
  for (const [F, ops, len] of [[FS, southOps, 24], [FN, northOps, 24], [FE, [], 16], [FW, [], 16]]) {
    F.wall('rustic', 0, 0, len, F1, 0.35, ops, { solid: true });
    F.wall('stucco', 0, F1, len, TOP + 0.3 - F1, 0.35, ops);
    F.wall('plasterIn', 0, 0, len, HALL, 0.35, ops, { n0: -0.35, solid: true });
    F.box('stone', 0, len, F1 - 0.15, F1 + 0.1, 0, 0.1, D);                                  // string course
    F.box('stone', 0, 0.7, 0, TOP, 0, 0.07, D); F.box('stone', len - 0.7, len, 0, TOP, 0, 0.07, D);   // corner strips
    ops.forEach((p, i) => {
      if (p.v === 0) {                                                                         // doorway surround
        const r = p.w / 2, vs = p.h - r;
        F.archRing('stone', p.u, vs, r, r + 0.22, 0, 0.07, D);
        F.box('stone', p.u - r - 0.22, p.u - r, 0, vs, 0, 0.07, D); F.box('stone', p.u + r, p.u + r + 0.22, 0, vs, 0, 0.07, D);
      } else if (p.k === 'nobile') F.window(p, { ped: (i + (p.u / 4 | 0)) % 2 ? 'tri' : 'flat', set: 0.3 });
      else F.window(p, { set: 0.3 });
    });
  }
  // giant pilasters and pediment on the lake front
  for (const u of [6, 10, 14, 18]) {
    FS.box('stone', u - 0.36, u + 0.36, F1 + 0.3, TOP - 0.5, 0, 0.2, D);
    FS.box('stone', u - 0.44, u + 0.44, F1 + 0.1, F1 + 0.42, 0, 0.26, D);
    FS.box('stone', u - 0.48, u + 0.48, TOP - 0.5, TOP - 0.1, 0, 0.3, D);
  }
  cornice(-12, 12, -30, -14, PY + TOP);
  {
    const v = TOP + 0.72, uL = 5.2, uR = 18.8, rise = 2.7;
    FS.gable('stucco', uL, uR, v, rise, -0.2, 0.45);
    const sh = new THREE.Shape(); sh.moveTo(uL - 0.5, v); sh.lineTo(uR + 0.5, v); sh.lineTo(12, v + rise + 0.42); sh.closePath();
    const hole = new THREE.Path(); hole.moveTo(uL + 0.75, v + 0.26); hole.lineTo(uR - 0.75, v + 0.26); hole.lineTo(12, v + rise - 0.1); hole.closePath();
    sh.holes.push(hole); FS.extrude('stone', sh, -0.2, 0.68);
    const disc = new THREE.CircleGeometry(0.6, 20); disc.translate(12, v + 1.05, 0.46); FS.place(disc); addGeo('glass', disc, { n: true });
    const tor = new THREE.TorusGeometry(0.68, 0.09, 6, 22); tor.translate(12, v + 1.05, 0.47); FS.place(tor); addGeo('stone', tor, D);
  }
  hipRoof('roof', -12, 12, -30, -14, PY + TOP + 0.7, 3.3, 0.75);
  for (const [x, z] of [[-6.5, -26], [6.5, -26], [-6.5, -18.5], [6.5, -18.5]]) {
    slab('stucco', x - 0.5, x + 0.5, PY + TOP + 1.2, PY + TOP + 3.9, z - 0.35, z + 0.35);
    slab('stone', x - 0.62, x + 0.62, PY + TOP + 3.9, PY + TOP + 4.08, z - 0.47, z + 0.47);
  }

  // ---- great hall ----
  slab('marble', -11.3, 11.3, PY - 0.1, PY, -29.3, -14.7, { n: true });
  floorRect(-11.3, 11.3, -29.3, -14.7, PY);
  slab('ceiling', -11.3, 11.3, PY + HALL, PY + HALL + 0.2, -29.3, -14.7);
  for (const z of [-26.4, -23.45, -20.55, -17.6]) slab('stoneIn', -11.3, 11.3, PY + HALL - 0.4, PY + HALL, z - 0.18, z + 0.18, D);
  for (const x of [-7.5, -3.75, 0, 3.75, 7.5]) slab('stoneIn', x - 0.18, x + 0.18, PY + HALL - 0.4, PY + HALL, -29.3, -14.7, D);
  // the four inside faces of the hall: south, north, east, west
  const inFrames = [frame(11.3, PY, -14.7, '-z'), frame(-11.3, PY, -29.3, '+z'), frame(11.3, PY, -29.3, '-x'), frame(-11.3, PY, -14.7, '+x')];
  inFrames.forEach((F, i) => {
    const len = i < 2 ? 22.6 : 14.6;
    F.box('stoneIn', 0, len, HALL - 0.55, HALL, 0, 0.42, D);                                   // cornice under the ceiling
    F.box('stoneIn', 0, len, HALL - 1.2, HALL - 0.95, 0, 0.14, D);
    const at = i < 2 ? [1.3, 5.3, 9.3, 13.3, 17.3, 21.3] : [2.3, 7.3, 12.3];
    for (const u of at) {
      F.box('stoneIn', u - 0.32, u + 0.32, 0.5, HALL - 1.2, 0, 0.13, D);
      F.box('stoneIn', u - 0.4, u + 0.4, 0, 0.5, 0, 0.2, D);
      F.box('stoneIn', u - 0.42, u + 0.42, HALL - 1.6, HALL - 1.2, 0, 0.2, D);
    }
    if (i >= 2) for (const u of [4.8, 9.8]) {                                                  // closed doors to the wings
      F.pane(u, 1.75, 1.7, 3.5, 0.03, 'door');
      F.box('stoneIn', u - 1.07, u - 0.85, 0, 3.72, 0, 0.1, D); F.box('stoneIn', u + 0.85, u + 1.07, 0, 3.72, 0, 0.1, D);
      F.box('stoneIn', u - 1.07, u + 1.07, 3.5, 3.72, 0, 0.1, D); F.box('stoneIn', u - 1.2, u + 1.2, 3.9, 4.05, 0, 0.22, D);
    }
  });
  // chandelier
  {
    const cx = 0, cy = PY + 7.4, cz = -22;
    const ringG = new THREE.TorusGeometry(1.35, 0.045, 6, 28).rotateX(PI / 2).translate(cx, cy, cz); addGeo('gilt', ringG, D);
    const ring2 = new THREE.TorusGeometry(0.8, 0.04, 6, 22).rotateX(PI / 2).translate(cx, cy + 0.55, cz); addGeo('gilt', ring2, D);
    addGeo('gilt', new THREE.CylinderGeometry(0.03, 0.03, PY + HALL - cy - 0.5, 5).translate(cx, (cy + 0.6 + PY + HALL) / 2, cz), D);
    addGeo('gilt', new THREE.SphereGeometry(0.2, 10, 8).translate(cx, cy - 0.25, cz), D);
    for (let k = 0; k < 18; k++) {
      const inner = k >= 12, a = (k / (inner ? 6 : 12)) * TAU, r = inner ? 0.8 : 1.35, y = inner ? cy + 0.55 : cy;
      addGeo('cream', new THREE.CylinderGeometry(0.025, 0.025, 0.22, 5).translate(cx + Math.cos(a) * r, y + 0.13, cz + Math.sin(a) * r), D);
      addGeo('glow', new THREE.SphereGeometry(0.05, 6, 5).translate(cx + Math.cos(a) * r, y + 0.29, cz + Math.sin(a) * r), { d: true, n: true });
    }
    const lamp = new THREE.PointLight(0xffd29a, 85, 28, 2); lamp.position.set(cx, cy - 0.6, cz); scene.add(lamp);
  }
  // two console tables with urns, to give the room a scale
  for (const sx of [-1, 1]) {
    const x = sx * 10.55, z = -22;
    slab('stoneIn', x - 0.4, x + 0.4, PY + 0.86, PY + 0.94, z - 1.1, z + 1.1, D);
    slab('gilt', x - 0.3, x + 0.3, PY, PY + 0.86, z - 0.9, z - 0.8, D); slab('gilt', x - 0.3, x + 0.3, PY, PY + 0.86, z + 0.8, z + 0.9, D);
    collideBox(x - 0.45, x + 0.45, z - 1.15, z + 1.15, PY, PY + 1.2);
    urnXf.push(xform(x, PY + 0.94, z, 0.6));
  }

  // ---- loggia: x -10.3..10.3, z -14..-9.2 ----
  slab('paving', -10.3, 10.3, TY - 0.2, PY, -14.0, -9.2);
  floorRect(-10.3, 10.3, -14.7, -9.2, PY);
  stairs('stone', { x0: -10.3, x1: 10.3, z0: -9.2, z1: -8.0, yLow: TY, yHigh: PY, axis: 'z', up: -1, n: 4, base: TY - 0.2 });
  const SP = 3.9;                                                                               // springing height of the arches
  const FA = frame(-10.45, PY + SP, -9.3, '+z'), arches = [2.45, 6.45, 10.45, 14.45, 18.45].map((u) => ({ u, v: 0, w: 3.1, h: 1.55, arch: true }));
  FA.wall('stucco', 0, 0, 20.9, F1 - SP, 0.6, arches, { seg: 14 });
  for (const a of arches) { FA.archRing('stone', a.u, 0, 1.55, 1.74, 0, 0.06, D); FA.box('stone', a.u - 0.15, a.u + 0.15, 1.5, 1.95, 0, 0.12, D); }
  for (const x of [-10, -6, -2, 2, 6, 10]) column('stone', x, PY, -9.6, SP, 0.3);
  const FLE = frame(10.45, PY + SP, -9.3, '+x'), FLW = frame(-10.45, PY + SP, -14.0, '-x');
  FLE.wall('stucco', 0.6, 0, 4.1, F1 - SP, 0.6, [{ u: 2.65, v: 0, w: 3.1, h: 1.55, arch: true }], { seg: 14 });
  FLW.wall('stucco', 0, 0, 4.1, F1 - SP, 0.6, [{ u: 2.05, v: 0, w: 3.1, h: 1.55, arch: true }], { seg: 14 });
  FLE.archRing('stone', 2.65, 0, 1.55, 1.74, 0, 0.06, D); FLW.archRing('stone', 2.05, 0, 1.55, 1.74, 0, 0.06, D);
  for (const sx of [-1, 1]) {
    slab('stone', sx * 10.15 - 0.3, sx * 10.15 + 0.3, PY, PY + SP, -13.98, -13.72, D);          // responds against the wall
    slab('stone', sx * 10.15 - 0.36, sx * 10.15 + 0.36, PY + SP - 0.3, PY + SP, -14.0, -13.66, D);
    balustrade(sx * 10.15, -13.6, sx * 10.15, -10.05, PY, { noStart: true, noEnd: true });
  }
  slab('ceiling', -9.85, 9.85, PY + F1 - 0.42, PY + F1 - 0.3, -14.0, -9.9, { n: true });
  slab('stone', -10.6, 10.6, PY + F1 - 0.3, PY + F1 + 0.02, -14.0, -9.15);                      // balcony deck and its lip
  balustrade(-10.35, -9.4, 10.35, -9.4, PY + F1 + 0.02, { bay: 4 });
  balustrade(-10.35, -13.9, -10.35, -9.4, PY + F1 + 0.02, { noEnd: true }); balustrade(10.35, -13.9, 10.35, -9.4, PY + F1 + 0.02, { noEnd: true });

  // ---- wings ----
  for (const sx of [1, -1]) {
    const xa = sx > 0 ? 12 : -28, xb = xa + 16, z0 = -28.5, z1 = -16, WT = 11.2;
    slab('stone', xa - (sx < 0 ? 0.25 : 0), xb + (sx > 0 ? 0.25 : 0), TY - 0.2, PY, z0 - 0.25, z1 + 0.25);
    const long = [2.2, 6.07, 9.93, 13.8], short = [2.6, 6.25, 9.9];
    const mk = (us) => us.flatMap((u) => [{ u, v: 1.25, w: 1.7, h: 3.6, arch: true }, { u, v: 7.3, w: 1.5, h: 2.9, k: 1 }]);
    const sides = [[frame(xa, PY, z1, '+z'), 16, mk(long)], [frame(xb, PY, z0, '-z'), 16, mk(long)],
      sx > 0 ? [frame(xb, PY, z1, '+x'), 12.5, mk(short)] : [frame(xa, PY, z0, '-x'), 12.5, mk(short)]];
    for (const [F, len, ops] of sides) {
      F.wall('rustic', 0, 0, len, F1, 0.45, ops); F.wall('stucco', 0, F1, len, WT - F1, 0.45, ops);
      F.box('stone', 0, len, F1 - 0.15, F1 + 0.1, 0, 0.1, D);
      F.box('stone', 0, 0.6, 0, WT - 0.7, 0, 0.07, D); F.box('stone', len - 0.6, len, 0, WT - 0.7, 0, 0.07, D);
      ops.forEach((p, i) => F.window(p, p.k ? { ped: (i >> 1) % 2 ? 'flat' : 'tri', shut: true } : {}));
    }
    slab('soil', xa + 0.5, xb - 0.5, PY, PY + WT - 0.5, z0 + 0.5, z1 - 0.5, { n: true });       // dark core behind the glass
    cornice(xa, xb, z0, z1, PY + WT - 0.7);
    hipRoof('roof', xa, xb, z0, z1, PY + WT, 2.8, 0.7);
    slab('stucco', (xa + xb) / 2 - 0.45, (xa + xb) / 2 + 0.45, PY + WT + 0.8, PY + WT + 3.3, -22.6, -21.9);
    slab('stone', (xa + xb) / 2 - 0.57, (xa + xb) / 2 + 0.57, PY + WT + 3.3, PY + WT + 3.46, -22.72, -21.78);
    collideBox(xa, xb, z0, z1, TY - 1, PY + WT);
  }

  // ---- north entrance porch ----
  slab('stone', -3.4, 3.4, TY - 0.2, PY, -33.2, -30.0);
  floorRect(-3.4, 3.4, -33.2, -29.3, PY);
  stairs('stone', { x0: -3.4, x1: 3.4, z0: -34.4, z1: -33.2, yLow: TY, yHigh: PY, axis: 'z', up: 1, n: 4, base: TY - 0.2 });
  for (const sx of [-1, 1]) {
    column('stone', sx * 2.75, PY, -32.75, 5.3, 0.31);
    slab('stone', sx * 2.75 - 0.32, sx * 2.75 + 0.32, PY, PY + 5.3, -30.28, -30.0, D);
  }
  slab('stone', -3.45, 3.45, PY + 5.3, PY + 5.85, -33.25, -30.0);
  balustrade(-3.25, -33.05, 3.25, -33.05, PY + 5.85); balustrade(-3.25, -30.2, -3.25, -33.05, PY + 5.85, { noStart: true, noEnd: true });
  balustrade(3.25, -30.2, 3.25, -33.05, PY + 5.85, { noStart: true, noEnd: true });
}
