
// ===========================================================================
// Other visitors. The shared code (client/wwwad-visitors.js) keeps the list of
// who is here, their names over their heads and the chat box; this file draws
// them, each as someone under a parasol, and tells the
// shared code about the palace. If there is no server, none of this shows and
// the palace is walked alone.
// ===========================================================================

// --- the figure ------------------------------------------------------------------
// A visitor here is someone in a long linen coat under a parasol of their own colour: the street's umbrella, for better weather.
// Three instanced meshes (figures, parasols, and a patch of shade under each), none drawn until someone comes. They are lit by the
// same sun as everything else, are not colliders, and are left out of the lake's reflection.
const VISITOR_MAX = 32;                                    // how many visitors from the network are drawn at once
const COATS = [[0.78, 0.72, 0.6], [0.55, 0.63, 0.72], [0.74, 0.56, 0.5], [0.56, 0.66, 0.54], [0.66, 0.62, 0.74], [0.4, 0.44, 0.52], [0.82, 0.8, 0.76]];       // linens, kept below white so the sun does not wash them out
let drawVisitors = () => 0;                                // set by buildVisitors; draws the visitors in the list and says how many
function buildVisitors() {
  const paint = (g, c) => { g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((_, i) => c[i % 3]), 3)); return g; };
  const cloth = [1, 1, 1], face = [0.66, 0.54, 0.46], dark = [0.16, 0.14, 0.13], wood = [0.36, 0.25, 0.17];       // cloth takes each visitor's own coat colour
  const figure = mergeGeometries([                         // stands on y = 0, faces +z
    paint(new THREE.CylinderGeometry(0.16, 0.27, 1.15, 10).translate(0, 0.865, 0), cloth),                 // coat, shin to shoulder
    paint(new THREE.SphereGeometry(0.2, 10, 6).scale(1, 0.42, 0.72).translate(0, 1.43, 0), cloth),          // shoulders
    paint(new THREE.SphereGeometry(0.105, 10, 8).translate(0, 1.61, 0), face),                              // head
    paint(new THREE.SphereGeometry(0.112, 10, 6, 0, TAU, 0, 1.25).translate(0, 1.615, -0.012), dark),        // hair
    ...[-1, 1].map((sx) => paint(new THREE.BoxGeometry(0.1, 0.3, 0.13).translate(sx * 0.075, 0.15, 0), dark)),
    paint(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 5).translate(0.14, 1.7, 0.05), wood),               // the parasol's stick
  ], false);
  const canopy = mergeGeometries([new THREE.ConeGeometry(0.8, 0.27, 18, 1, true).translate(0.14, 2.245, 0.05), new THREE.SphereGeometry(0.03, 6, 4).translate(0.14, 2.39, 0.05)], false);
  const figures = new THREE.InstancedMesh(figure, std({ vertexColors: true, roughness: 0.85 }), VISITOR_MAX);
  const parasols = new THREE.InstancedMesh(canopy, std({ roughness: 0.75, side: THREE.DoubleSide }), VISITOR_MAX);
  const shade = new THREE.InstancedMesh(new THREE.CircleGeometry(0.62, 18).rotateX(-PI / 2).translate(0.14, 0.03, 0.05), new THREE.MeshBasicMaterial({ color: 0x0a1418, transparent: true, opacity: 0.2, depthWrite: false }), VISITOR_MAX);
  const M4 = new THREE.Matrix4(), R = new THREE.Quaternion(), S = new THREE.Vector3(), at = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  for (const mesh of [figures, parasols, shade]) { mesh.setColorAt(0, C.setRGB(1, 1, 1)); mesh.frustumCulled = false; mesh.layers.set(1); mesh.count = 0; scene.add(mesh); }
  figures.receiveShadow = parasols.receiveShadow = true;    // they darken in the palace's shadow, but cast none of their own: the shadow map is drawn once
  drawVisitors = (list) => {
    const n = Math.min(list.length, VISITOR_MAX);
    for (let i = 0; i < n; i++) {
      const v = list[i];
      M4.compose(at.set(v.x, v.y + v.bob, v.z), R.setFromAxisAngle(UP, v.yaw + PI), S.set(v.s, v.s * v.tall, v.s));       // a figure faces +z; a visitor's heading is the way their camera looks, which is -z
      figures.setMatrixAt(i, M4); parasols.setMatrixAt(i, M4);
      shade.setMatrixAt(i, M4.compose(at.set(v.x, v.y, v.z), R, S.set(v.s, 1, v.s)));
      figures.setColorAt(i, C.setRGB(v.coat[0], v.coat[1], v.coat[2])); parasols.setColorAt(i, C.set(v.colour));
    }
    figures.count = parasols.count = shade.count = n;
    if (n) for (const mesh of [figures, parasols, shade]) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; }
    return n;
  };
}

// --- everything else ---------------------------------------------------------------
// Who is here, their names and what they say, the name box and the chat: the shared code in client/wwwad-visitors.js.
const net = wwwadVisitors({
  url: TEST && TEST.server !== undefined ? TEST.server || null : wwwadServerUrl(),       // a test can name a server, or say there is none
  camera, view: canvas, headHeight: 2.5,
  me: () => [P.x, P.gy, P.z, P.yaw],
  draw: (list) => drawVisitors(list),
  dress(v, n) { v.coat = COATS[n % COATS.length]; },
  ...((el) => ({ labels: el('labels'), who: el('who'), nameBox: el('name'), swatchRow: el('swatches'), chat: el('chat') }))((id) => document.getElementById(id)),       // the page's elements
  chatOptions: { buttonClass: 'chip',
    onOpen() { keys.clear(); closePlaces(); if (document.pointerLockElement) document.exitPointerLock(); },      // stop walking and free the mouse while typing
    onClose(byUser) { if (byUser) canvas.focus({ preventScroll: true }); } },                                      // and hand the keys back to walking afterwards
  onJoin() { standAside(); },
  onStatus() { walker.refreshHint(); },                    // while there is a server, the hint says how to chat
});

// With a server answering, do not put an arrival on top of someone: if anyone is within a metre, step up to a metre aside, onto floor that can be stood on.
function standAside() {
  if (!net.joined || (net.state !== 'open' && !net.present)) return;       // a watcher has no body to be in anyone's way
  if (![...net.visitors.values()].some((v) => Math.hypot(v.person.p[0] - P.x, v.person.p[2] - P.z) < 1 && Math.abs(v.person.p[1] - P.gy) < 2)) return;       // and only if someone is standing here already
  for (let tries = 0; tries < 10; tries++) {
    const a = Math.random() * TAU, r = 0.4 + Math.random() * 0.6, [x, z] = resolve(P.x + Math.cos(a) * r, P.z + Math.sin(a) * r, P.gy), g = groundAt(x, z, P.gy);
    if (Math.abs(g - P.gy) < 0.3 && Math.hypot(x - P.x, z - P.z) < 1.2) { P.x = x; P.z = z; P.gy = P.y = g; return; }
  }
}
