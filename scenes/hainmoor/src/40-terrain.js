
// ===========================================================================
// The ground: a low dome of moor with the henge on its crown, rolling a little
// further out, level where the barrow stands. The barrow's mound is part of the
// height the walker stands on, but is drawn as a mesh of its own, because its
// front is cut off sheer behind the stones of the entrance.
// ===========================================================================

const BARROW = { face: 45, cx: 56, cz: -18, a: 14, b: 9, H: 5.2, hall: 53.4, end: 58.6 };     // a long mound lying east-west, entered from its west end (x = face); a passage runs in to a chamber (hall..end)

function naturalHeight(x, z) {
  const r = Math.hypot(x, z);
  return 2 + 3.4 * Math.exp(-(r * r) / 2500) + fbm(x / 46 + 3, z / 46 - 2, 3) * 1.5 * smoothstep(10, 40, r) + fbm(x / 11, z / 11 + 7, 2) * 0.16 * smoothstep(4, 16, r);
}
const BY = naturalHeight(49, BARROW.cz);                // the level the barrow is built on
function baseHeight(x, z) {                             // the moor without the mound
  const n = naturalHeight(x, z);
  const dx = Math.max(41 - x, 0, x - 72), dz = Math.max(BARROW.cz - 11 - z, 0, z - BARROW.cz - 11), d = Math.hypot(dx, dz);
  return d >= 9 ? n : lerp(BY, n, smoothstep(0, 9, d));
}
function moundHeight(x, z) {
  if (x < BARROW.face) return 0;
  const ex = (x - BARROW.cx) / BARROW.a, ez = (z - BARROW.cz) / BARROW.b, e = 1 - ex * ex - ez * ez;
  return e <= 0 ? 0 : BARROW.H * Math.pow(e, 0.8);
}
const terrainHeight = (x, z) => baseHeight(x, z) + moundHeight(x, z);

// The trodden ways: from where a visitor arrives to the henge, and from the henge to the barrow's door.
const PATHS = [[0, 46, 0, 9], [2, -3, 43.5, BARROW.cz]];
function pathNear(x, z) {                               // 1 on the middle of a path, 0 a couple of metres off it
  let best = 9;
  for (const [ax, az, bx, bz] of PATHS) {
    const ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - ux * t, z - az - uz * t) + noise2(x / 5, z / 5) * 0.5);
  }
  return 1 - smoothstep(0.3, 1.7, best);
}

const _gc = [new THREE.Color(0x787d5b), new THREE.Color(0xa39c74), new THREE.Color(0x6f6064), new THREE.Color(0x525644), new THREE.Color(0x776c57)];
function groundColour(x, z, out) {                      // sour green, bleached grass, heather, wet dark hollows; earth where feet have worn it
  const n1 = fbm(x / 34 + 9, z / 34 + 2, 3), n2 = fbm(x / 9 - 4, z / 9 + 11, 3), n3 = fbm(x / 21 + 31, z / 21 - 17, 3);
  out.copy(_gc[0]).lerp(_gc[1], smoothstep(-0.25, 0.4, n1 + n2 * 0.5));
  out.lerp(_gc[2], smoothstep(0.12, 0.42, n3 + n2 * 0.25) * 0.8 * smoothstep(12, 26, Math.hypot(x, z)));
  out.lerp(_gc[3], smoothstep(0.1, 0.5, -n1 - n3 * 0.4) * 0.7);
  out.lerp(_gc[4], pathNear(x, z) * 0.6);
  return out;
}

let tufts;
function buildTerrain() {
  const N = Q.terrainN, V = N + 1, c = new THREE.Color();
  const coord = new Float32Array(V);
  for (let i = 0; i < V; i++) { const t = (i / N) * 2 - 1; coord[i] = 70 * t + 80 * t * t * t; }          // finer cells in the middle, where the visitor walks
  const grid = (xs, zs, height, keep) => {
    const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), idx = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = xs[i], z = zs[j];
      pos[k * 3] = x; pos[k * 3 + 1] = height(x, z); pos[k * 3 + 2] = z; uv[k * 2] = x; uv[k * 2 + 1] = z;
      groundColour(x, z, c); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1;
      if (keep && !keep(xs[i], xs[i + 1], zs[j], zs[j + 1])) continue;
      idx.push(a, d, b, b, d, e);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, M.turf); mesh.matrixAutoUpdate = false; scene.add(mesh); return mesh;
  };
  grid(coord, coord, baseHeight);
  // the mound: half-metre cells, only where it rises
  const xs = [], zs = [];
  for (let x = BARROW.face; x <= BARROW.cx + BARROW.a + 0.5; x += 0.5) xs.push(x);
  for (let z = BARROW.cz - BARROW.b - 0.5; z <= BARROW.cz + BARROW.b + 0.5; z += 0.5) zs.push(z);
  grid(xs, zs, terrainHeight, (x0, x1, z0, z1) => moundHeight(x0, z0) + moundHeight(x1, z0) + moundHeight(x0, z1) + moundHeight(x1, z1) > 0);

  // Tussocks: two crossed cards of grass blades each, coloured like the ground they stand on, and stirred by the wind.
  const card = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), geo = mergeGeometries([0, 1, 2, 3].map((k) => card.clone().rotateY(k * PI / 2)), false);       // each card twice, back to back
  geo.attributes.normal.array.fill(0); for (let i = 0; i < geo.attributes.normal.count; i++) geo.attributes.normal.setY(i, 1);       // lit as the ground is, whichever way a card faces
  const mat = std({ map: T.tuft, alphaTest: 0.4, roughness: 1 });
  const wind = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = wind;
    shader.vertexShader = 'uniform float uWind;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float wPhase = instanceMatrix[3].x * 0.21 + instanceMatrix[3].z * 0.17;
        transformed.x += (sin(uWind * 1.3 + wPhase) + 0.5 * sin(uWind * 3.1 + wPhase * 2.3)) * 0.1 * uv.y * uv.y;
      #endif`);
  };
  animated.push((t) => { wind.value = REDUCED ? 0 : t; });
  const r = mulberry32(5150), n = Q.tufts; tufts = new THREE.InstancedMesh(geo, mat, n);
  let made = 0;
  for (let tries = 0; made < n && tries < n * 4; tries++) {
    const a = r() * TAU, rad = 112 * Math.pow(r(), 0.62), x = Math.sin(a) * rad, z = Math.cos(a) * rad, s = 0.4 + r() * 0.5, yaw = r() * PI, tall = 0.2 + r() * 0.26;
    if (pathNear(x, z) > 0.35 + r() * 0.4) continue;                                                  // feet keep the paths short
    if (x > BARROW.face - 2.5 && x < BARROW.face + 0.6 && Math.abs(z - BARROW.cz) < 1.6) continue;          // and the barrow's doorstep
    groundColour(x, z, c); const k = 0.95 + r() * 0.45; c.r *= k * 1.1; c.g *= k * 1.07; c.b *= k * 0.9;
    tufts.setMatrixAt(made, _mx.compose(_v.set(x, terrainHeight(x, z) - 0.03, z), _q.setFromAxisAngle(_up, yaw), _s.set(s, tall, s)));
    tufts.setColorAt(made, c); made++;
  }
  tufts.count = made; tufts.instanceMatrix.needsUpdate = true; tufts.instanceColor.needsUpdate = true; tufts.frustumCulled = false; tufts.layers.set(1);
  scene.add(tufts);
}
