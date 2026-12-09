
// ===========================================================================
// Other visitors. The shared code (client/wwwad-visitors.js) keeps the list of
// who is here, their names over their heads and the chat box; this file draws
// them, each as a cloaked figure carrying a lantern, and tells the
// shared code about the moor. If there is no server, none of this shows and
// the moor is walked alone.
// ===========================================================================

// --- the figure ------------------------------------------------------------------
// A visitor here is someone in a hooded cloak holding a lantern out in front of them, lit in their own colour. In fog the light
// is seen before its bearer: the lantern's glow is drawn to carry further than the grey of the figure does.
// Instanced meshes (figures, lanterns, a patch of shade under each) and one set of points for the glows; nothing is drawn
// until someone comes. Visitors are not colliders.
const VISITOR_MAX = 32;                                    // how many visitors from the network are drawn at once
const COATS = [[0.15, 0.13, 0.115], [0.1, 0.125, 0.14], [0.16, 0.11, 0.1], [0.11, 0.14, 0.105], [0.13, 0.12, 0.16], [0.08, 0.085, 0.1], [0.19, 0.175, 0.15]];       // dark wools; the moor's light is strong, so these are deeper than they look
const LAMP_AT = [0.27, 0.9, 0.4];                          // where the lantern hangs, on a figure standing at the origin facing +z
let drawVisitors = () => 0;                                // set by buildVisitors; draws the visitors in the list and says how many
function buildVisitors() {
  const paint = (g, c) => { g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((_, i) => c[i % 3]), 3)); return g; };
  const cloth = [1, 1, 1], face = [1.5, 1.2, 1.0], dark = [0.3, 0.3, 0.3];       // cloth takes each visitor's own cloak colour; the rest are tints of it
  const [lx, ly, lz] = LAMP_AT;
  const figure = mergeGeometries([                         // stands on y = 0, faces +z
    paint(new THREE.CylinderGeometry(0.2, 0.36, 1.4, 10).translate(0, 0.7, 0), cloth),                       // cloak, ground to shoulder
    paint(new THREE.SphereGeometry(0.27, 10, 6).scale(1, 0.42, 0.82).translate(0, 1.39, 0), cloth),            // its fall over the shoulders
    paint(new THREE.CylinderGeometry(0.12, 0.19, 0.2, 8).translate(0, 1.5, -0.01), cloth),                     // neck of the hood
    paint(new THREE.SphereGeometry(0.15, 10, 8).scale(1, 1.08, 1.12).translate(0, 1.64, -0.02), cloth),        // hood
    paint(new THREE.ConeGeometry(0.11, 0.26, 8).rotateX(-2.1).translate(0, 1.74, -0.17), cloth),               // and its peak, hanging back
    paint(new THREE.SphereGeometry(0.1, 8, 6).translate(0, 1.615, 0.07), face),                                // what shows of the face
    paint(new THREE.CylinderGeometry(0.04, 0.045, 0.46, 6).rotateX(1.15).translate(lx - 0.04, 1.17, 0.21), cloth),       // the arm that holds the lantern out
    paint(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 4).translate(lx, ly + 0.17, lz), dark),               // its ring and chain
    paint(new THREE.BoxGeometry(0.115, 0.025, 0.115).translate(lx, ly + 0.085, lz), dark), paint(new THREE.BoxGeometry(0.115, 0.025, 0.115).translate(lx, ly - 0.085, lz), dark),
  ], false);
  const figures = new THREE.InstancedMesh(figure, std({ vertexColors: true, roughness: 0.95 }), VISITOR_MAX);
  const lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.15, 0.09).translate(lx, ly, lz), new THREE.MeshBasicMaterial({ fog: false }), VISITOR_MAX);
  const shade = new THREE.InstancedMesh(new THREE.CircleGeometry(0.6, 18).rotateX(-PI / 2).translate(0, 0.04, 0), new THREE.MeshBasicMaterial({ color: 0x0c120e, transparent: true, opacity: 0.22, depthWrite: false }), VISITOR_MAX);
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(VISITOR_MAX * 3), 3)); glowGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(VISITOR_MAX * 3), 3));
  const glowMat = new THREE.ShaderMaterial({ uniforms: { uScale: { value: 1 }, uFogD: fogNow }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: /* glsl */`
      uniform float uScale; uniform float uFogD; varying vec3 vC; varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = min(uScale * 1.5 / max(0.5, -mv.z), 220.0);            // a metre and a half of glow round the lantern
        vC = color; vA = exp(-uFogD * uFogD * mv.z * mv.z * 0.3);            // fog dims it less than it dims the figure
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vC; varying float vA;
      void main() { float d = length(gl_PointCoord - 0.5) * 2.0, g = max(0.0, 1.0 - d); gl_FragColor = vec4((vC * 0.7 + 0.12) * g * g * (0.55 + 0.9 * g * g) * vA, 1.0); }` });
  const glows = new THREE.Points(glowGeo, glowMat); glows.renderOrder = 4;
  const M4 = new THREE.Matrix4(), R = new THREE.Quaternion(), S = new THREE.Vector3(), at = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  for (const mesh of [figures, lamps, shade]) { mesh.setColorAt(0, C.setRGB(1, 1, 1)); mesh.count = 0; }
  for (const mesh of [figures, lamps, shade, glows]) { mesh.frustumCulled = false; mesh.layers.set(1); scene.add(mesh); }
  glowGeo.setDrawRange(0, 0);
  drawVisitors = (list) => {
    const n = Math.min(list.length, VISITOR_MAX), gp = glowGeo.attributes.position, gc = glowGeo.attributes.color;
    for (let i = 0; i < n; i++) {
      const v = list[i], turn_ = v.yaw + PI, cs = Math.cos(turn_), sn = Math.sin(turn_), sy = v.s * v.tall;       // a figure faces +z; a visitor's heading is the way their camera looks, which is -z
      M4.compose(at.set(v.x, v.y + v.bob, v.z), R.setFromAxisAngle(UP, turn_), S.set(v.s, sy, v.s));
      figures.setMatrixAt(i, M4); lamps.setMatrixAt(i, M4);
      shade.setMatrixAt(i, M4.compose(at.set(v.x, v.y, v.z), R, S.set(v.s, 1, v.s)));
      figures.setColorAt(i, C.setRGB(v.coat[0], v.coat[1], v.coat[2])); lamps.setColorAt(i, C.set(v.colour).lerp(C2, 0.35));
      gp.setXYZ(i, v.x + (lx * cs + lz * sn) * v.s, v.y + v.bob + ly * sy, v.z + (-lx * sn + lz * cs) * v.s); C.set(v.colour); gc.setXYZ(i, C.r, C.g, C.b);
    }
    figures.count = lamps.count = shade.count = n; glowGeo.setDrawRange(0, n);
    if (n) {
      for (const mesh of [figures, lamps, shade]) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; }
      gp.needsUpdate = true; gc.needsUpdate = true;
      glowMat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360));
    }
    return n;
  };
  const C2 = new THREE.Color(1, 1, 1);
}

// --- everything else ---------------------------------------------------------------
// Who is here, their names and what they say, the name box and the chat: the shared code in client/wwwad-visitors.js.
const net = wwwadVisitors({
  url: TEST && TEST.server !== undefined ? TEST.server || null : wwwadServerUrl(),       // a test can name a server, or say there is none
  camera, view: canvas, headHeight: 2.0,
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
