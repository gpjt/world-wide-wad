
// ===========================================================================
// Builders. Static scenery is collected per material and merged into a handful
// of meshes at the end, so the whole estate costs a few dozen draw calls.
// ===========================================================================

const batches = new Map();
const colliders = [];          // things the walker cannot pass: boxes {x0,x1,z0,z1,y0,y1} and posts {cx,cz,r,y0,y1}
const floors = [];             // walkable surfaces: {x0,x1,z0,z1,y | y(x,z), in?(x,z)}

const collideBox = (x0, x1, z0, z1, y0, y1) => colliders.push({ x0, x1, z0, z1, y0, y1 });
const collideCircle = (cx, cz, r, y0, y1) => colliders.push({ cx, cz, r, y0, y1 });
const floorRect = (x0, x1, z0, z1, y) => floors.push({ x0, x1, z0, z1, y });

// o.d: detail (left out of the lake reflection), o.n: casts no shadow
function addGeo(mat, geo, o) {
  if (geo.index) { const g2 = geo.toNonIndexed(); geo.dispose(); geo = g2; }
  for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k);
  const key = mat + (o && o.d ? '|d' : '') + (o && o.n ? '|n' : '');
  let b = batches.get(key); if (!b) batches.set(key, b = []);
  b.push(geo); return geo;
}
function flushBatches() {
  for (const [key, geos] of batches) {
    const [name, ...flags] = key.split('|');
    const g = mergeGeometries(geos, false); geos.forEach((x) => x.dispose());
    const mesh = new THREE.Mesh(g, M[name]);
    mesh.castShadow = !flags.includes('n'); mesh.receiveShadow = true;
    if (flags.includes('d')) mesh.layers.set(1);
    mesh.matrixAutoUpdate = false; scene.add(mesh);
  }
  batches.clear();
}

// Box-project UVs from world position so textures keep one scale on every surface.
function worldUV(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i));
    else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i));
    else uv.setXY(i, p.getX(i), p.getY(i));
  }
  return geo;
}

function slab(mat, x0, x1, y0, y1, z0, z1, o) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed();
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  worldUV(g); addGeo(mat, g, o);
  if (o && o.solid) collideBox(x0, x1, z0, z1, y0, y1);
}
const ring = (mat, x0, x1, z0, z1, y0, y1, out, o) => slab(mat, x0 - out, x1 + out, y0, y1, z0 - out, z1 + out, o);

function lathe(profile, seg) {
  return new THREE.LatheGeometry(profile.map((p) => new THREE.Vector2(Math.max(p[0], 0.0005), p[1])), seg).toNonIndexed();
}

// --- facades -------------------------------------------------------------------
// A frame is a facade's own coordinate system: u runs left to right as seen from outside,
// v is height above the frame origin, n is distance out from the wall plane.
const FACE_ANG = { '+z': 0, '-z': PI, '+x': PI / 2, '-x': -PI / 2 };
function frame(x, y, z, face) {
  const ang = FACE_ANG[face], c = Math.round(Math.cos(ang)), s = Math.round(Math.sin(ang));
  const F = {};
  F.pt = (u, v, n = 0) => [x + u * c + n * s, y + v, z - u * s + n * c];
  F.place = (g) => { if (ang) g.rotateY(ang); g.translate(x, y, z); return g; };
  F.box = (mat, u0, u1, v0, v1, n0, n1, o) => {
    const a = F.pt(u0, v0, n0), b = F.pt(u1, v1, n1);
    slab(mat, Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[1], b[1], Math.min(a[2], b[2]), Math.max(a[2], b[2]), o);
  };
  // Wall of thickness t behind the plane n0, pierced by openings {u, v, w, h, arch}.
  // Openings that start at the wall's foot become doorways; the rest are windows.
  F.wall = (mat, u0, v0, len, h, t, ops, o = {}) => {
    const n0 = o.n0 || 0, doors = [], holes = [];
    for (const p of ops || []) {
      if (p.u + p.w / 2 <= u0 || p.u - p.w / 2 >= u0 + len) continue;
      const pv = p.v - v0; if (pv + p.h <= 0.01 || pv >= h - 0.01) continue;
      if (pv <= 0.01) doors.push({ u: p.u - u0, w: p.w, h: p.h + pv, arch: p.arch });
      else holes.push({ u: p.u - u0, v: pv, w: p.w, h: p.h, arch: p.arch });
    }
    doors.sort((a, b) => a.u - b.u);
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (const d of doors) {
      const r = d.w / 2, hs = d.arch ? d.h - r : d.h;
      sh.lineTo(d.u - r, 0); if (hs > 0.001) sh.lineTo(d.u - r, hs);
      if (d.arch) sh.absarc(d.u, hs, r, PI, 0, true); else sh.lineTo(d.u + r, hs);
      if (hs > 0.001) sh.lineTo(d.u + r, 0);
    }
    sh.lineTo(len, 0); sh.lineTo(len, h); sh.lineTo(0, h); sh.closePath();
    for (const p of holes) {
      const r = p.w / 2, hs = p.arch ? p.h - r : p.h, hole = new THREE.Path();
      hole.moveTo(p.u - r, p.v); hole.lineTo(p.u + r, p.v); hole.lineTo(p.u + r, p.v + hs);
      if (p.arch) hole.absarc(p.u, p.v + hs, r, 0, PI, false); else hole.lineTo(p.u - r, p.v + hs);
      hole.closePath(); sh.holes.push(hole);
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: o.seg || 9 });
    g.translate(u0, v0, n0 - t); F.place(g); worldUV(g); addGeo(mat, g, o);
    if (o.solid) {
      let a = 0;
      const seg = (p, q) => {
        if (q - p < 0.05) return;
        const A = F.pt(u0 + p, v0, n0 - t), B = F.pt(u0 + q, v0 + h, n0);
        collideBox(Math.min(A[0], B[0]), Math.max(A[0], B[0]), Math.min(A[2], B[2]), Math.max(A[2], B[2]), A[1], B[1]);
      };
      for (const d of doors) { seg(a, d.u - d.w / 2); a = d.u + d.w / 2; }
      seg(a, len);
    }
  };
  F.pane = (u, v, w, h, n, mat = 'glass') => {
    const g = new THREE.PlaneGeometry(w, h); g.translate(u, v, n); F.place(g); addGeo(mat, g, { n: true });
  };
  // Any 2D outline in facade coordinates, extruded between n0 and n1.
  F.extrude = (mat, shape, n0, n1, o) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: n1 - n0, bevelEnabled: false, curveSegments: 10 });
    g.translate(0, 0, n0); F.place(g); worldUV(g); addGeo(mat, g, o);
  };
  F.archRing = (mat, u, vs, rIn, rOut, n0, n1, o) => {
    const sh = new THREE.Shape(); sh.moveTo(u - rOut, vs); sh.absarc(u, vs, rOut, PI, 0, true);
    sh.lineTo(u + rIn, vs); sh.absarc(u, vs, rIn, 0, PI, false); sh.closePath();
    F.extrude(mat, sh, n0, n1, o);
  };
  F.gable = (mat, uL, uR, v, rise, n0, n1, o) => {
    const sh = new THREE.Shape(); sh.moveTo(uL, v); sh.lineTo(uR, v); sh.lineTo((uL + uR) / 2, v + rise); sh.closePath();
    F.extrude(mat, sh, n0, n1, o);
  };
  // Window dressing for an opening already cut by F.wall.
  F.window = (p, o = {}) => {
    const { u, v, w, h } = p, set = o.set || 0.26, D = { d: true };
    F.pane(u, v + h / 2, w + 0.12, h + 0.12, -set);
    if (p.arch) {
      const r = w / 2, vs = v + h - r;
      F.archRing('stone', u, vs, r, r + 0.2, 0, 0.07, D);
      F.box('stone', u - r - 0.2, u - r, v, vs, 0, 0.07, D); F.box('stone', u + r, u + r + 0.2, v, vs, 0, 0.07, D);
      F.box('stone', u - 0.16, u + 0.16, vs + r - 0.05, vs + r + 0.42, 0, 0.13, D);            // keystone
    } else {
      const j = o.shut ? 0.1 : 0.2;
      F.box('stone', u - w / 2 - j, u - w / 2, v, v + h, 0, 0.07, D); F.box('stone', u + w / 2, u + w / 2 + j, v, v + h, 0, 0.07, D);
      F.box('stone', u - w / 2 - j, u + w / 2 + j, v + h, v + h + 0.22, 0, 0.09, D);
      if (o.ped) {                                                                               // cornice shelf and pediment
        F.box('stone', u - w / 2 - 0.42, u + w / 2 + 0.42, v + h + 0.34, v + h + 0.48, 0, 0.3, D);
        if (o.ped === 'tri') F.gable('stone', u - w / 2 - 0.42, u + w / 2 + 0.42, v + h + 0.48, 0.52, 0, 0.24, D);
      }
      if (o.shut) {
        const sw = w / 2 - 0.02;
        F.box('shutter', u - w / 2 - j - sw - 0.03, u - w / 2 - j - 0.03, v, v + h, 0.01, 0.06, D);
        F.box('shutter', u + w / 2 + j + 0.03, u + w / 2 + j + sw + 0.03, v, v + h, 0.01, 0.06, D);
      }
    }
    if (o.sill !== false) F.box('stone', u - w / 2 - 0.3, u + w / 2 + 0.3, v - 0.15, v, 0, 0.2, D);
  };
  return F;
}

// --- columns, balustrades, urns --------------------------------------------------
function columnGeo(h, r, seg = 14) {
  const pl = r * 0.4, ab = r * 0.32, base = r * 0.6, cap = r * 0.95;
  const y0 = pl, y1 = h - ab, s0 = y0 + base, s1 = y1 - cap, P = [];
  P.push([0, y0], [r * 1.42, y0], [r * 1.46, y0 + base * 0.3], [r * 1.34, y0 + base * 0.56], [r * 1.16, y0 + base * 0.64], [r * 1.18, y0 + base * 0.84], [r * 1.02, y0 + base]);
  for (let i = 0; i <= 6; i++) { const t = i / 6; P.push([r * (1 - 0.17 * t * t * (1.5 - 0.5 * t)), lerp(s0, s1, t)]); }   // entasis
  P.push([r * 0.9, s1 + cap * 0.08], [r * 0.86, s1 + cap * 0.2], [r * 0.9, s1 + cap * 0.3], [r * 0.86, s1 + cap * 0.42], [r * 1.2, s1 + cap * 0.86], [r * 1.24, s1 + cap], [0, y1]);
  return mergeGeometries([
    lathe(P, seg),
    new THREE.BoxGeometry(r * 3.1, pl, r * 3.1).translate(0, pl / 2, 0).toNonIndexed(),
    new THREE.BoxGeometry(r * 2.75, ab, r * 2.75).translate(0, h - ab / 2, 0).toNonIndexed(),
  ], false);
}
function column(mat, x, y, z, h, r, o) {
  const g = columnGeo(h, r, o && o.seg); g.translate(x, y, z); addGeo(mat, g, o);
  if (!(o && o.ghost)) collideCircle(x, z, r * 1.45, y, y + h);
}

const balusterXf = [], urnXf = [], potXf = [];
const _mx = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
const xform = (x, y, z, s = 1, yaw = 0, sy = s) => new THREE.Matrix4().compose(_v.set(x, y, z), _q.setFromAxisAngle(_up, yaw), _s.set(s, sy, s));

// Straight stone balustrade from (x0,z0) to (x1,z1), level at y or sloping up to o.y1.
function balustrade(x0, z0, x1, z1, y, o = {}) {
  const y1 = o.y1 === undefined ? y : o.y1, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), H = 0.96, D = { d: true };
  const nSeg = Math.max(1, Math.round(len / (o.bay || 3.2)));
  for (let i = 0; i <= nSeg; i++) {                                              // piers
    if ((i === 0 && o.noStart) || (i === nSeg && o.noEnd)) continue;
    const t = i / nSeg, px = x0 + dx * t, pz = z0 + dz * t, py = y + (y1 - y) * t;
    slab('stone', px - 0.21, px + 0.21, py, py + H + 0.06, pz - 0.21, pz + 0.21, D);
    slab('stone', px - 0.26, px + 0.26, py + H + 0.06, py + H + 0.14, pz - 0.26, pz + 0.26, D);
  }
  const rail = (a, b, w) => {
    const g = new THREE.BoxGeometry(Math.hypot(len, y1 - y), b - a, w).toNonIndexed();
    g.rotateZ(Math.atan2(y1 - y, len)); g.rotateY(Math.atan2(-dz, dx));
    g.translate((x0 + x1) / 2, (y + y1) / 2 + (a + b) / 2, (z0 + z1) / 2);
    worldUV(g); addGeo('stone', g, D);
  };
  rail(0, 0.13, 0.3); rail(0.83, 0.96, 0.32);
  for (let i = 0; i < nSeg; i++) {                                               // balusters between the piers
    const segLen = len / nSeg, m = Math.max(1, Math.floor((segLen - 0.5) / 0.235));
    for (let k = 0; k < m; k++) {
      const t = (i + (0.25 + (segLen - 0.5) * (k + 0.5) / m) / segLen) / nSeg;
      balusterXf.push(new THREE.Matrix4().makeTranslation(x0 + dx * t, y + (y1 - y) * t + 0.13, z0 + dz * t));
    }
  }
  const px = Math.abs(dx) > Math.abs(dz) ? 0 : 0.2, pz = px ? 0 : 0.2;
  collideBox(Math.min(x0, x1) - px, Math.max(x0, x1) + px, Math.min(z0, z1) - pz, Math.max(z0, z1) + pz, Math.min(y, y1), Math.max(y, y1) + 1.1);
}

function pedestal(x, y, z, w, h, o) {
  slab('stone', x - w / 2 - 0.06, x + w / 2 + 0.06, y, y + 0.14, z - w / 2 - 0.06, z + w / 2 + 0.06, o);
  slab('stone', x - w / 2, x + w / 2, y + 0.14, y + h - 0.1, z - w / 2, z + w / 2, o);
  slab('stone', x - w / 2 - 0.07, x + w / 2 + 0.07, y + h - 0.1, y + h, z - w / 2 - 0.07, z + w / 2 + 0.07, o);
  collideBox(x - w / 2, x + w / 2, z - w / 2, z + w / 2, y, y + h + 1);
}
const urn = (x, y, z, s = 1) => urnXf.push(xform(x, y, z, s));
function urnOnPedestal(x, y, z, h = 1.0, s = 1) { pedestal(x, y, z, 0.62, h, { d: true }); urn(x, y + h, z, s); }
const pot = (x, y, z, s = 1) => { potXf.push(xform(x, y, z, s)); collideCircle(x, z, 0.42 * s, y, y + 1.6); };

// Flight of solid steps plus the ramp the walker actually follows.
// o: {x0,x1,z0,z1,yLow,yHigh,axis:'x'|'z',up:+1|-1,n,base}
function stairs(mat, o) {
  const n = o.n, rise = (o.yHigh - o.yLow) / n, ax = o.axis === 'x';
  const a0 = ax ? o.x0 : o.z0, a1 = ax ? o.x1 : o.z1, tread = (a1 - a0) / n, bot = o.base === undefined ? o.yLow - 0.3 : o.base;
  for (let i = 0; i < n; i++) {
    const lo = o.up > 0 ? a0 + i * tread : a1 - (i + 1) * tread, top = o.yLow + (i + 1) * rise;
    if (ax) slab(mat, lo, lo + tread, bot, top, o.z0, o.z1, o.opt); else slab(mat, o.x0, o.x1, bot, top, lo, lo + tread, o.opt);
  }
  floors.push({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1,
    y: (x, z) => { const t = clamp(((ax ? x : z) - a0) / (a1 - a0), 0, 1); return lerp(o.yLow, o.yHigh, o.up > 0 ? t : 1 - t); } });
}

// Hipped tile roof over a rectangle; the ridge runs along the longer side.
function hipRoof(mat, x0, x1, z0, z1, y, rise, over) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0 + 2 * over, d = z1 - z0 + 2 * over, turn = d > w;
  const W = turn ? d : w, Dp = turn ? w : d, hw = W / 2, hd = Dp / 2, rx = hw - hd, sl = Math.hypot(hd, rise);
  const pos = [], uv = [];
  const face =(a, b, c, e, ua, ub, uc, ue) => { pos.push(...a, ...b, ...c, ...a, ...c, ...e); uv.push(ua, 0, ub, 0, uc, sl, ua, 0, uc, sl, ue, sl); };
  const tri = (a, b, c, ua, ub) => { pos.push(...a, ...b, ...c); uv.push(ua, 0, ub, 0, (ua + ub) / 2, sl); };
  face([-hw, 0, hd], [hw, 0, hd], [rx, rise, 0], [-rx, rise, 0], -hw, hw, rx, -rx);          // front slope
  face([hw, 0, -hd], [-hw, 0, -hd], [-rx, rise, 0], [rx, rise, 0], -hw, hw, rx, -rx);        // back slope
  tri([-hw, 0, -hd], [-hw, 0, hd], [-rx, rise, 0], -hd, hd);                                 // hip ends
  tri([hw, 0, hd], [hw, 0, -hd], [rx, rise, 0], -hd, hd);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  if (turn) g.rotateY(PI / 2);
  g.translate(cx, y, cz); addGeo(mat, g);
}

// Stone cornice in three courses with modillion blocks; its top is 0.7 above y.
function cornice(x0, x1, z0, z1, y, sides = 'nsew') {
  ring('stone', x0, x1, z0, z1, y, y + 0.22, 0.14); ring('stone', x0, x1, z0, z1, y + 0.22, y + 0.46, 0.34); ring('stone', x0, x1, z0, z1, y + 0.46, y + 0.7, 0.62);
  const D = { d: true }, step = 0.78;
  for (let x = x0 + 0.3; x < x1; x += step) {
    if (sides.includes('s')) slab('stone', x - 0.11, x + 0.11, y + 0.27, y + 0.46, z1 + 0.34, z1 + 0.58, D);
    if (sides.includes('n')) slab('stone', x - 0.11, x + 0.11, y + 0.27, y + 0.46, z0 - 0.58, z0 - 0.34, D);
  }
  for (let z = z0 + 0.3; z < z1; z += step) {
    if (sides.includes('e')) slab('stone', x1 + 0.34, x1 + 0.58, y + 0.27, y + 0.46, z - 0.11, z + 0.11, D);
    if (sides.includes('w')) slab('stone', x0 - 0.58, x0 - 0.34, y + 0.27, y + 0.46, z - 0.11, z + 0.11, D);
  }
}
