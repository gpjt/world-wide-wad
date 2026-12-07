
// ===========================================================================
// Terrain: one height function for everything from the quay to the far Alps.
// The mainland shore runs from behind-left to ahead-right; the palace stands on a
// promontory pushed out from it, so there is water on three sides.
// ===========================================================================

const LK = { nx: 0.5145, nz: 0.8575, ax: -0.8575, az: 0.5145, z0: -150 };   // (u along the shore, v out into the lake)
const lakeU = (x, z) => x * LK.ax + (z - LK.z0) * LK.az;
const lakeV = (x, z) => x * LK.nx + (z - LK.z0) * LK.nz;
const lakeXZ = (u, v) => [u * LK.ax + v * LK.nx, LK.z0 + u * LK.az + v * LK.nz];

const shoreNear = (u) => -30 + 60 * Math.sin((u - 450) / 350) + 150 * Math.exp(-(((u - 950) / 260) ** 2))
  + 110 * Math.exp(-(((u + 1100) / 300) ** 2)) + 22 * Math.sin(u / 90 + 0.4);
const shoreFar = (u) => 1950 + 400 * Math.sin(u / 1700 + 0.6) + 160 * Math.sin(u / 640 + 1.9) - 650 * smoothstep(3600, 7600, u);
const PROM_K = 0.014;                                 // the promontory's outline: z = 40 - k x^2

function mountain(q, x, z, A, R) {                    // height gained q metres inland from the lakeside shelf
  if (q <= 0) return 0;
  const base = A * (1 - Math.exp(-q / R));
  const crest = 0.42 + 1.05 * ridged(x / 2300 + 3.1, z / 2300 - 1.7, 5);
  const fold = fbm(x / 420 + 7, z / 420 - 3, 4) * 70 * Math.min(1, q / 350);
  return base * crest + fold * (0.25 + base / A);
}
const bank = (p) => 1.7 * (1 - Math.exp(-p / 5));

function naturalHeight(x, z) {
  const u = lakeU(x, z), v = lakeV(x, z);
  const pMain = shoreNear(u) - v;
  const pProm = (40 - PROM_K * x * x - z) / Math.sqrt(1 + (2 * PROM_K * x) ** 2);
  const pFar = v - shoreFar(u);
  const pEndA = u - 8300 - 420 * Math.sin(v / 800), pEndB = -u - 7900 + 300 * Math.sin(v / 600);
  const pNear = smax(pMain, pProm, 30);
  let h = -Infinity;
  if (pNear > 0) {
    let n = bank(pNear) + 0.065 * Math.min(pNear, 150) + mountain(pMain - 150, x, z, 1250, 1250) * (0.38 + 0.62 * smoothstep(300, 1000, Math.abs(u + 250)));   // a saddle behind the palace keeps sky above its roofs
    n += 15 * Math.exp(-(x * x + (z + 122) * (z + 122)) / 2600);            // wooded knoll behind the forecourt
    n += fbm(x / 60, z / 60, 3) * 1.6 * smoothstep(8, 40, pNear);
    h = n;
  }
  if (pFar > 0) h = Math.max(h, bank(pFar) + 0.09 * Math.min(pFar, 40) + mountain(pFar - 40, x, z, 1600, 1300));
  if (pEndA > 0) h = Math.max(h, bank(pEndA) + mountain(pEndA, x, z, 2500, 1700));
  if (pEndB > 0) h = Math.max(h, bank(pEndB) + mountain(pEndB, x, z, 1900, 1700));
  if (h === -Infinity) h = -0.5 - Math.min(48, -Math.max(pNear, pFar, pEndA, pEndB) * 0.14);
  if (h > 0) h *= 1 - smoothstep(7400, 9000, Math.hypot(x, z)) * 0.985;     // let the world sink into the haze at its rim
  return h;
}

// The estate caps the ground just under its slabs; outside its walls the natural slope takes over.
const EST = { x0: -38.5, x1: 38.5, z0: -66.5, z1: 53 };
function estateCap(z) {
  if (z <= 7.4) return TY - 0.45;
  if (z < 8.6) return lerp(TY - 0.45, GY - 0.3, (z - 7.4) / 1.2);
  if (z <= 45.5) return GY - 0.3;
  return lerp(GY - 0.3, -3.5, clamp((z - 45.5) / 2, 0, 1));
}
function terrainHeight(x, z) {
  const n = naturalHeight(x, z);
  const cx = clamp(x, EST.x0, EST.x1), cz = clamp(z, EST.z0, EST.z1), d = Math.hypot(x - cx, z - cz);
  if (d > 10) return n;
  const capped = Math.min(n, estateCap(cz));
  return d === 0 ? capped : lerp(capped, n, smoothstep(0, 10, d));
}

let terrainMesh;
function buildTerrain() {
  const N = Q.terrainN, V = N + 1, cz0 = -8;
  const A = 1.1 * N, B = 9000 - A;                                         // ~2.2 m cells around the estate, growing with distance
  const coord = new Float32Array(V);
  for (let i = 0; i < V; i++) { const t = (i / N) * 2 - 1; coord[i] = A * t + B * t * t * t * t * t; }
  const H = new Float32Array(V * V), pos = new Float32Array(V * V * 3), col = new Float32Array(V * V * 3), uv = new Float32Array(V * V * 2);
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const x = coord[i], z = coord[j] + cz0, k = j * V + i, h = terrainHeight(x, z);
    H[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; uv[k * 2] = x; uv[k * 2 + 1] = z;
  }
  const C = (hex) => new THREE.Color(hex);
  const cBed = C(0x39463f), cPebble = C(0xb9ad93), cMeadow = C(0x8aa556), cForest = C(0x45683e), cDeep = C(0x304f33),
    cAlp = C(0x979a66), cRock = C(0x8f8a84), cSnow = C(0xf4f6fa), c = new THREE.Color(), c2 = new THREE.Color();
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const k = j * V + i, x = pos[k * 3], z = pos[k * 3 + 2], h = H[k];
    const i0 = Math.max(i - 1, 0), i1 = Math.min(i + 1, N), j0 = Math.max(j - 1, 0), j1 = Math.min(j + 1, N);
    const sx = (H[j * V + i1] - H[j * V + i0]) / (coord[i1] - coord[i0]), sz = (H[j1 * V + i] - H[j0 * V + i]) / (coord[j1] - coord[j0]);
    const slope = Math.hypot(sx, sz), n1 = fbm(x / 300, z / 300, 3);
    const n2 = noise2(x / 41, z / 41) * (1 - smoothstep(250, 900, Math.hypot(x, z)));       // fine variation only where the mesh can carry it
    c.copy(cForest).lerp(cDeep, smoothstep(-0.25, 0.45, n1 * 0.8 + n2 * 0.5));
    c.lerp(cMeadow, smoothstep(0.22, 0.6, n1 + 0.25 * n2) * (1 - smoothstep(400, 1000, h)) * 0.75);
    const tree = 1150 + n1 * 160;
    c.lerp(cAlp, smoothstep(tree - 150, tree + 100, h));
    c.lerp(cRock, Math.max(smoothstep(1.05, 1.7, slope), smoothstep(tree + 100, tree + 380, h) * 0.85));
    const snow = smoothstep(1380 + n1 * 150, 1560 + n1 * 150, h) * (1 - 0.5 * smoothstep(1.2, 2.2, slope));
    c.lerp(cSnow, snow);
    if (h < 1.3) c.lerp(c2.copy(cPebble), 1 - smoothstep(0.5, 1.3, h));
    if (h < 0) c.lerp(cBed, smoothstep(0, -1.2, h) * 1);
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  const idx = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * V + i, b = a + 1, d = a + V, e = d + 1;
    if (H[a] < -3 && H[b] < -3 && H[d] < -3 && H[e] < -3) continue;          // lake bed nobody can see
    idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  terrainMesh = new THREE.Mesh(g, std({ vertexColors: true, map: T.land, roughness: 1 }));
  terrainMesh.receiveShadow = true; terrainMesh.matrixAutoUpdate = false;
  scene.add(terrainMesh);
}

// --- lakeside villages: a few hundred tiny houses so the far shores read as lived in ---
function buildVillages() {
  const body = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0).toNonIndexed();
  const roof = new THREE.ConeGeometry(0.8, 0.42, 4, 1).rotateY(PI / 4).translate(0, 1.21, 0).toNonIndexed();
  const paint = (g, r, gg, b) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); };
  const rc = new THREE.Color(0xb86a45); paint(body, 1, 1, 1); paint(roof, rc.r, rc.g, rc.b);
  const geo = mergeGeometries([body, roof], false);
  const walls = [0xf2e3c0, 0xead0a0, 0xf0c8a8, 0xf5efe0, 0xe6b98c, 0xf3dcb4, 0xdcc7a0].map((h) => new THREE.Color(h));
  const sites = [   // [u, shore, houses, spread]
    [950, 'near', 110, 150], [2500, 'near', 60, 120], [-1150, 'near', 70, 130],
    [-700, 'far', 90, 170], [900, 'far', 120, 200], [2700, 'far', 80, 160], [-2600, 'far', 60, 150], [4600, 'far', 60, 150],
  ];
  const list = [];
  for (const [u0, side, n, spread] of sites) {
    for (let k = 0; k < n; k++) {
      const g1 = (rand() + rand() + rand() - 1.5) / 1.5, u = u0 + g1 * spread * 1.6, inland = 6 + rand() * rand() * 150;
      const v = side === 'near' ? shoreNear(u) - inland : shoreFar(u) + inland, [x, z] = lakeXZ(u, v), h = naturalHeight(x, z);
      if (h < 1.6 || h > 110 || Math.hypot(x, z) < 330) continue;
      list.push([x, h - 0.5, z, rr(7, 12), rr(6, 13), rr(7, 12), rand() * PI, pick(walls)]);
    }
    const u = u0 + rr(-40, 40), v = side === 'near' ? shoreNear(u) - 40 : shoreFar(u) + 40, [x, z] = lakeXZ(u, v), h = naturalHeight(x, z);
    if (h > 1.6) list.push([x, h - 0.5, z, 5, 30, 5, rand() * PI, walls[3]]);                // campanile
  }
  const mesh = new THREE.InstancedMesh(geo, std({ vertexColors: true, roughness: 0.9 }), list.length);
  list.forEach((s, i) => {
    mesh.setMatrixAt(i, _mx.compose(_v.set(s[0], s[1], s[2]), _q.setFromAxisAngle(_up, s[6]), _s.set(s[3], s[4], s[5])));
    mesh.setColorAt(i, s[7]);
  });
  mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.frustumCulled = false;
  scene.add(mesh);
}
