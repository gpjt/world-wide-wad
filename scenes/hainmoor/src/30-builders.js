
// ===========================================================================
// Builders. Static scenery is collected per material and merged into a handful
// of meshes at the end, so the whole moor costs a few draw calls.
// ===========================================================================

const batches = new Map();
const colliders = [];          // things the walker cannot pass: boxes {x0,x1,z0,z1,y0,y1} and posts {cx,cz,r,y0,y1}
const floors = [];             // walkable surfaces over the ground: {x0,x1,z0,z1,y | y(x,z), in?(x,z)}

const collideBox = (x0, x1, z0, z1, y0, y1) => colliders.push({ x0, x1, z0, z1, y0, y1 });
const collideCircle = (cx, cz, r, y0, y1) => colliders.push({ cx, cz, r, y0, y1 });
const floorRect = (x0, x1, z0, z1, y) => floors.push({ x0, x1, z0, z1, y });

// o.d: detail (layer 1). A geometry keeps its vertex colours only in a material that uses them.
function addGeo(mat, geo, o) {
  if (geo.index) { const g2 = geo.toNonIndexed(); geo.dispose(); geo = g2; }
  const keep = M[mat].vertexColors ? ['position', 'normal', 'uv', 'color'] : ['position', 'normal', 'uv'];
  for (const k of Object.keys(geo.attributes)) if (!keep.includes(k)) geo.deleteAttribute(k);
  const key = mat + (o && o.d ? '|d' : '');
  let b = batches.get(key); if (!b) batches.set(key, b = []);
  b.push(geo); return geo;
}
function flushBatches() {
  for (const [key, geos] of batches) {
    const [name, ...flags] = key.split('|');
    const g = mergeGeometries(geos, false); geos.forEach((x) => x.dispose());
    const mesh = new THREE.Mesh(g, M[name]);
    if (flags.includes('d')) mesh.layers.set(1);
    if (name === 'shade') mesh.renderOrder = 1;
    mesh.matrixAutoUpdate = false; scene.add(mesh);
  }
  batches.clear();
}

// The same for a rough stone, but choosing the side to project from once for each triangle, so that none is smeared across a corner.
function faceUV(geo) {
  const p = geo.attributes.position, uv = geo.attributes.uv, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    b.sub(a); c.sub(a); b.cross(c); const ax = Math.abs(b.x), ay = Math.abs(b.y), az = Math.abs(b.z);
    for (let k = i; k < i + 3; k++) {
      if (ay >= ax && ay >= az) uv.setXY(k, p.getX(k), p.getZ(k)); else if (ax >= az) uv.setXY(k, p.getZ(k), p.getY(k)); else uv.setXY(k, p.getX(k), p.getY(k));
    }
  }
  return geo;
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

const _mx = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);

// A standing stone, made from a box: its corners rounded off, narrowing a little toward the top, and its surface pushed in and out
// by noise so that no two are alike. It stands on y = 0 with its width along x and its thickness along z; seed picks the shape.
function megalith(w, h, d, seed, o = {}) {
  let g = new THREE.BoxGeometry(1, 1, 1, Math.max(2, Math.round(w * 1.6)), Math.max(2, Math.round(h * 1.4)), Math.max(2, Math.round(d * 1.6)));
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, taper = o.taper === undefined ? 0.16 : o.taper, rough = o.rough === undefined ? 0.09 : o.rough, sx = seed * 7.31, sz = seed * 3.77;
  for (let i = 0; i < p.count; i++) {
    let a = p.getX(i) * 2, b = p.getY(i) * 2, c = p.getZ(i) * 2;                       // -1..1 across the box
    const k = Math.pow(a * a * a * a + b * b * b * b + c * c * c * c, 0.25 * 0.85);      // 1 on a face, more at an edge, most at a corner: pull those in
    a /= k; b /= k; c /= k;
    const t = (b + 1) / 2, n = 1 - taper * t * t;
    let x = a * w / 2 * n, y = t * h, z = c * d / 2 * n;
    const s = Math.min(w, d) * rough;
    x += noise2(y * 0.55 + sx, z * 0.8 + sz) * s + noise2(y * 1.9 + sz, z * 2.3 + sx) * s * 0.35;
    z += noise2(x * 0.6 + sz, y * 0.55 + sx + 9) * s + noise2(x * 2.1 + sx, y * 1.8 + 4) * s * 0.35;
    y += noise2(x * 0.7 + sx + 3, z * 0.7 + sz + 5) * s * 0.9 * t;
    x += (o.lean || 0) * y;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  g = g.toNonIndexed();
  // Damp and green at the foot, weathered pale toward the top: carried as vertex colours, which tint the stone texture.
  const q = g.attributes.position, col = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) {
    const t = q.getY(i) / h, low = 1 - smoothstep(0.02, 0.3 + 0.1 * noise2(q.getX(i) * 0.9 + sx, q.getZ(i) * 0.9 + sz), t), v = 0.9 + 0.16 * noise2(q.getX(i) * 0.7 + sz, q.getY(i) * 0.5 + sx) + 0.1 * t;
    col[i * 3] = v * (1 - 0.42 * low); col[i * 3 + 1] = v * (1 - 0.3 * low); col[i * 3 + 2] = v * (1 - 0.45 * low);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.count * 2), 2));
  return g;
}
