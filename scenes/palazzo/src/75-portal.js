
// ===========================================================================
// The ways out of the palace: stone doorways. One is in the back of the archway
// under the stair landing, where a wall fountain used to be, and leads to
// Amagasa Street; one stands by itself in the middle of the tempietto and leads
// to Hainmoor; one stands in the lake at the foot of the quay's water steps,
// half under, and leads to Nerathis: one wades down the steps and through it.
// Each is a plain stone surround, and in it, through a slow mist,
// the other place: a small picture of that scene, built into the page (see
// build.mjs). Light runs round the edge of the door, and motes of it drift up.
// The street's is gold and violet. The moor's is silver, and its fog lies on
// the temple floor. The sea's is the green of shallow water.
//
// Walking into one navigates the browser to that site, as clicking a link
// would (client/wwwad-links.js). The links are written once, here.
// ===========================================================================

// Where each portal leads comes from WWWAD_SITES, written into the page when it is built (scripts/sites.mjs): the other sites' ports on this machine by default, their real addresses for the deployed build.
const PORTAL_HREF = TEST && TEST.portalHref ? (typeof TEST.portalHref === 'string' ? { amagasa: TEST.portalHref } : TEST.portalHref) : {};
const PORTAL = { x: 0, w: 1.3, h: 2.5, y: GY, face: 14.4, back: 12.8 };     // the street's door: 1.3 m by 2.5 m with a round head, in the back wall (z = 12.8) of an archway whose mouth is at z = 14.4
const TEMPLE = { x: 28.3, z: 54.4, w: 1.3, h: 2.5, y: GY + 0.45 };          // the moor's door: the same size, free-standing at the centre of the tempietto, across the way in from the garden
const SEA = { x: 0, z: 53.3, w: 1.3, h: 3.0, y: -0.6 };                      // the sea's door: taller, standing free on the water steps with its sill 0.6 m under the lake
const PORTALS = [
  { key: 'amagasa', label: 'Amagasa Street', href: PORTAL_HREF.amagasa || WWWAD_SITES.amagasa, arrive: 'catwalk', back: 'Amagasa door' },             // each arrives by the portal that leads back here
  { key: 'hainmoor', label: 'Hainmoor', href: PORTAL_HREF.hainmoor || WWWAD_SITES.hainmoor, arrive: 'lariano-gate', back: 'Hainmoor door' },
  { key: 'nerathis', label: 'Nerathis', href: PORTAL_HREF.nerathis || WWWAD_SITES.nerathis, arrive: 'palazzo-door', back: 'Nerathis door' },
];

const portalClock = { value: 0 };
// The door itself: the other place through mist, light running round its edge, a star here and there. o: { a, b: its two colours, gain, mist, both: seen from both sides }
function doorSheet(picture, PW, PH, r, spring, o) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: portalClock, uPic: { value: null }, uHas: { value: 0 }, uSize: { value: new THREE.Vector2(PW, PH) }, uDoor: { value: new THREE.Vector2(r, spring) },
      uA: { value: new THREE.Vector3(...o.a) }, uB: { value: new THREE.Vector3(...o.b) }, uGain: { value: o.gain }, uMist: { value: o.mist } },
    transparent: true, depthWrite: false, side: o.both ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uHas; uniform float uGain; uniform float uMist; uniform vec3 uA; uniform vec3 uB; uniform vec2 uSize; uniform vec2 uDoor; uniform sampler2D uPic; varying vec2 vUv;
      #include <common>
      float hashP(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float mistP(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hashP(i), hashP(i + vec2(1.0, 0.0)), f.x), mix(hashP(i + vec2(0.0, 1.0)), hashP(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main() {
        vec2 d = vec2((vUv.x - 0.5) * uSize.x, vUv.y * uSize.y);                 // metres from the middle of the sill
        float r = uDoor.x, spring = uDoor.y, h = spring + r;
        float sd = d.y > spring ? length(d - vec2(0.0, spring)) - r : max(abs(d.x) - r, -d.y);       // distance from the edge of the door, negative inside it
        vec3 gold = uA, violet = uB;                                             // the door's two colours: gold and violet for the street's, silver and grey-green for the moor's
        // inside: the picture, its middle part, swimming a little as if seen through moving air
        vec2 c = d - vec2(0.0, h * 0.5); float turn = 0.03 * sin(uTime * 0.31), cs = cos(turn), sn = sin(turn);
        vec2 q = mat2(cs, -sn, sn, cs) * c + vec2(sin(d.y * 3.0 + uTime * 0.8), cos(d.x * 4.0 + uTime * 0.7)) * 0.008;
        vec3 pic = texture2D(uPic, clamp(vec2(0.5 + q.x / (h * 0.82), 0.5 + q.y / h), 0.004, 0.996)).rgb * uGain;
        float mist = mistP(d * 1.6 + vec2(uTime * 0.05, -uTime * 0.09)) * 0.6 + mistP(d * 3.6 - vec2(uTime * 0.11, uTime * 0.04)) * 0.4;       // mist drifting over it,
        mist = clamp(mist * mist * 0.6 + smoothstep(-0.3, 0.0, sd) * 0.7, 0.0, 1.0);                                                  // thickest at the edge
        vec3 col = mix(violet * 0.5, mix(pic, mix(violet, gold, 0.35) * 0.55, mist * uMist), uHas);                                        // until the picture has loaded, only the mist
        vec2 cell = floor(d * 9.0); float star = hashP(cell), tw = max(0.0, sin(uTime * (0.6 + star * 1.4) + star * 40.0));              // a star here and there, coming and going
        col += gold * step(0.86, star) * pow(tw, 6.0) * smoothstep(0.34, 0.0, length(fract(d * 9.0) - 0.5)) * 1.6;
        // the edge: light that runs slowly round the door, and its glow on the wall
        float along = d.y > spring ? atan(d.x, d.y - spring) * r : sign(d.x) * (1.5708 * r + spring - d.y);                           // distance round the frame from the top of the arch, one way and the other
        float run = 0.55 + 0.45 * sin(along * 5.0 - uTime * 1.3) * sin(along * 1.7 + uTime * 0.6);
        float edge = exp(-abs(sd + 0.045) * 30.0), glow = exp(-max(sd, 0.0) * 5.5);       // just inside the stone, where it can be seen
        vec3 light = mix(gold, violet, 0.5 + 0.5 * sin(along * 1.3 + uTime * 0.4)) * (edge * (0.7 + 0.9 * run) + glow * 0.22);
        float inside = smoothstep(0.012, -0.012, sd);
        gl_FragColor = vec4(mix(light, col + light, inside), max(inside, clamp(edge + glow * 0.5, 0.0, 1.0)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pic = new THREE.TextureLoader().load(picture, () => { mat.uniforms.uHas.value = 1; });
  pic.colorSpace = THREE.SRGBColorSpace; mat.uniforms.uPic.value = pic;
  return mat;
}
// Motes of light that rise by a door and wander off. spots: n of [x, z] where each starts; rise: how high they climb.
const moteScale = { value: 1 };
function doorMotes(spots, y, rise, colour) {
  const N = spots.length, seed = new Float32Array(N * 4), pos = new Float32Array(N * 3);
  spots.forEach(([sx, sz], i) => seed.set([sx, sz, (i * 0.381966) % 1, 0.035 + ((i * 7) % 11) * 0.004], i * 4));
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const moteMat = new THREE.ShaderMaterial({ uniforms: { uTime: portalClock, uY: { value: y }, uScale: moteScale, uRise: { value: rise }, uCol: { value: new THREE.Vector3(...colour) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec4 aSeed; uniform float uTime; uniform float uY; uniform float uScale; uniform float uRise; varying float vA;
      void main() {
        float t = fract(aSeed.z + uTime * aSeed.w), ph = aSeed.z * 50.0;        // each one's slow climb, over and over
        vec3 p = vec3(aSeed.x + sin(uTime * 0.5 + ph) * 0.22, uY + 0.1 + t * uRise, aSeed.y + cos(uTime * 0.4 + ph * 1.3) * 0.18);
        vA = sin(t * 3.14159) * (0.45 + 0.55 * sin(uTime * (1.5 + aSeed.z * 2.0) + ph));
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uScale * (0.045 + 0.03 * aSeed.z) / max(0.3, -mv.z);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCol; varying float vA;
      void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uCol * smoothstep(0.5, 0.0, d) * max(vA, 0.0) * 1.3, 1.0); }` });
  const motes = new THREE.Points(moteGeo, moteMat); motes.frustumCulled = false; motes.layers.set(1); motes.renderOrder = 3; scene.add(motes);
}
// The name of a place, cut into a tablet of stone.
function doorTablet(text) {
  return canvasTex(512, 96, (g, cw, ch) => {
    g.fillStyle = '#d9d0bc'; g.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? '70,62,48' : '255,250,238'},${0.03 + (i * 7 % 5) * 0.012})`; g.fillRect((i * 193) % cw, (i * 71) % ch, 2 + (i % 3), 1 + (i % 2)); }       // the grain of the stone
    g.strokeStyle = 'rgba(70,60,46,0.55)'; g.lineWidth = 2; g.strokeRect(7, 7, cw - 14, ch - 14);
    g.font = '600 46px "Bodoni Moda", Didot, "Bodoni 72", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    try { g.letterSpacing = '5px'; } catch (err) { /* older browsers: closer letters */ }
    g.fillStyle = 'rgba(255,252,244,0.7)'; g.fillText(text, cw / 2 + 1.5, ch / 2 + 4.5);       // the lit lower edge of each cut
    g.fillStyle = '#3d3528'; g.fillText(text, cw / 2, ch / 2 + 3);
  });
}

function buildPortal() {
  animated.push((t) => { portalClock.value = t; moteScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360)); });       // so a mote is the same size in the world on any screen
  buildStreetDoor(); buildMoorDoor(); buildSeaDoor();
}
function buildSeaDoor() {
  const { x, z, w, h, y } = SEA, r = w / 2, spring = h - r, PW = w + 1.0, PH = h + 0.6, T2 = 0.15;
  // the same surround as the moor's door, standing free in the water: two jambs and a round head, with the tablet on top; it can be waded round
  for (const s of [-1, 1]) { slab('stone', x + s * r - (s < 0 ? 0.2 : 0), x + s * r + (s > 0 ? 0.2 : 0), y, y + spring, z - T2, z + T2, { d: true }); collideBox(x + s * r - (s < 0 ? 0.2 : 0), x + s * r + (s > 0 ? 0.2 : 0), z - T2, z + T2, y, y + h); }
  addGeo('stone', new THREE.TorusGeometry(r + 0.1, 0.1, 8, 24, PI).scale(1, 1, T2 / 0.1).translate(x, y + spring, z), { d: true });
  slab('stone', x - 0.78, x + 0.78, y + h + 0.2, y + h + 0.56, z - 0.06, z + 0.06, { d: true });
  const text = std({ map: doorTablet('NERATHIS'), roughness: 0.9 });
  for (const s of [-1, 1]) { const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.3).rotateY(s < 0 ? PI : 0).translate(x, y + h + 0.38, z + s * 0.065), text); plate.layers.set(1); scene.add(plate); }
  const mat = doorSheet(PICTURE_NERATHIS, PW, PH, r, spring, { a: [0.78, 1.0, 0.9], b: [0.16, 0.72, 0.78], gain: 1.15, mist: 0.45, both: true });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH).rotateY(PI).translate(x, y + PH / 2, z), mat); sheet.layers.set(1); sheet.renderOrder = 2; scene.add(sheet);       // faces the way down from the quay
  const spots = []; for (let i = 0; i < 40; i++) { const a = (i * 0.618034) % 1, b = (i * 0.754877) % 1; spots.push([x + (a - 0.5) * 2.4, z + (b - 0.5) * 2.2]); }
  doorMotes(spots, 0, 2.6, [0.6, 1.0, 0.9]);                // they rise from the water
}
function buildStreetDoor() {
  const { x, w, h, y, face, back } = PORTAL, r = w / 2, spring = h - r, PW = w + 1.0, PH = h + 0.6;
  // the surround: two jambs, a round head and a step
  for (const s of [-1, 1]) slab('stone', x + s * r - (s < 0 ? 0.17 : 0), x + s * r + (s > 0 ? 0.17 : 0), y, y + spring, back, back + 0.13, { d: true });
  addGeo('stone', new THREE.TorusGeometry(r + 0.085, 0.085, 6, 22, PI).scale(1, 1, 0.76).translate(x, y + spring, back + 0.065), { d: true });
  slab('stone', x - r - 0.3, x + r + 0.3, y, y + 0.07, back, back + 0.42, { d: true });
  const mat = doorSheet(PICTURE_AMAGASA, PW, PH, r, spring, { a: [1.0, 0.8, 0.45], b: [0.55, 0.42, 0.95], gain: 1.7, mist: 0.58 });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH).translate(x, y + PH / 2, back + 0.02), mat); sheet.layers.set(1); sheet.renderOrder = 2; scene.add(sheet);
  const spots = []; for (let i = 0; i < 70; i++) { const a = (i * 0.618034) % 1, b = (i * 0.754877) % 1; spots.push([x + (a - 0.5) * 2.7, back + 0.15 + b * b * 3.4]); }       // through the archway and out of it
  doorMotes(spots, y, 3.5, [1.0, 0.82, 0.5]);
  slab('stone', x - 1.32, x + 1.32, y + 4.52, y + 5.1, face, face + 0.07, { d: true });       // the tablet over the keystone
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.47).translate(x, y + 4.81, face + 0.075), std({ map: doorTablet('AMAGASA-DŌRI'), roughness: 0.9 })); plate.layers.set(1); scene.add(plate);
}
function buildMoorDoor() {
  const { x, z, w, h, y } = TEMPLE, r = w / 2, spring = h - r, PW = w + 1.0, PH = h + 0.6, T2 = 0.15;       // T2: half the thickness of the surround
  // the same surround, standing free: two jambs, a round head and a sill, with the tablet on top; it can be walked round
  for (const s of [-1, 1]) { slab('stone', x + s * r - (s < 0 ? 0.2 : 0), x + s * r + (s > 0 ? 0.2 : 0), y, y + spring, z - T2, z + T2, { d: true }); collideBox(x + s * r - (s < 0 ? 0.2 : 0), x + s * r + (s > 0 ? 0.2 : 0), z - T2, z + T2, y, y + h); }
  addGeo('stone', new THREE.TorusGeometry(r + 0.1, 0.1, 8, 24, PI).scale(1, 1, T2 / 0.1).translate(x, y + spring, z), { d: true });
  slab('stone', x - r - 0.3, x + r + 0.3, y, y + 0.05, z - 0.32, z + 0.32, { d: true });
  slab('stone', x - 0.78, x + 0.78, y + h + 0.2, y + h + 0.56, z - 0.06, z + 0.06, { d: true });
  const text = std({ map: doorTablet('HAINMOOR'), roughness: 0.9 });
  for (const s of [-1, 1]) { const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.3).rotateY(s < 0 ? PI : 0).translate(x, y + h + 0.38, z + s * 0.065), text); plate.layers.set(1); scene.add(plate); }
  const mat = doorSheet(PICTURE_HAINMOOR, PW, PH, r, spring, { a: [0.86, 0.9, 0.88], b: [0.5, 0.62, 0.58], gain: 1.15, mist: 0.5, both: true });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH).rotateY(PI).translate(x, y + PH / 2, z), mat); sheet.layers.set(1); sheet.renderOrder = 2; scene.add(sheet);       // faces the way in from the garden
  const spots = []; for (let i = 0; i < 44; i++) { const a = (i * 0.618034) % 1, b = (i * 0.754877) % 1; spots.push([x + (a - 0.5) * 2.2, z + (b - 0.5) * 2.6]); }
  doorMotes(spots, y, 3.0, [0.8, 0.86, 0.84]);

  // The moor's fog, lying on the temple floor: thickest at the door, gone by the columns.
  const fogMat = new THREE.ShaderMaterial({ uniforms: { uTime: portalClock }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      varying vec2 vP;
      void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec2 vP;
      float hashF(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float mistF(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hashF(i), hashF(i + vec2(1.0, 0.0)), f.x), mix(hashF(i + vec2(0.0, 1.0)), hashF(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main() {
        float d = length(vP), m = mistF(vP * 1.4 + vec2(uTime * 0.07, -uTime * 0.05)) * 0.6 + mistF(vP * 3.3 - vec2(uTime * 0.09, uTime * 0.06)) * 0.4;
        float a = smoothstep(2.5, 0.2, d + (m - 0.5) * 1.4) * (0.35 + 0.5 * m);
        gl_FragColor = vec4(vec3(0.74, 0.78, 0.78), a * 0.8);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const fog = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28).rotateX(-PI / 2), fogMat); fog.position.set(x, y + 0.06, z); fog.layers.set(1); fog.renderOrder = 1; scene.add(fog);
}

// Called every frame while walking: say where a door leads as the visitor comes up to it, and take them there when they walk in.
function portalFrame() {
  if (portalWays.leaving) return;
  let near = null, through = null;
  { // the street's door, at the back of the archway
    const { x, w, y, face, back } = PORTAL, garden = Math.abs(P.gy - y) < 0.3, out = P.z - face;      // out: how far in front of the wall; negative is inside the archway
    if (garden && out < 7 && Math.abs(P.x - x) < 4 + out * 0.4 && Math.cos(P.yaw) > 0.2) near = PORTALS[0];       // near it and facing it, not with their back to it having just arrived
    if (garden && P.z < back + 0.75 && Math.abs(P.x - x) < w / 2 + 0.1) through = PORTALS[0];       // right up to the door
  }
  { // the moor's door, which can be walked into from either side
    const { x, z, w, y } = TEMPLE, inside = Math.abs(P.gy - y) < 0.3, dz = P.z - z, fz = -Math.cos(P.yaw);
    if (Math.abs(P.gy - y) < 0.8 && Math.hypot(P.x - x, dz) < 6.5 && Math.abs(P.x - x) < 1.2 + Math.abs(dz) * 0.7 && fz * (dz > 0 ? -1 : 1) > 0.2) near = PORTALS[1];
    if (inside && Math.abs(dz) < 0.3 && Math.abs(P.x - x) < w / 2 - 0.05) through = PORTALS[1];
  }
  { // the sea's door, on the water steps: it can be waded into from either side
    const { x, z, w } = SEA, dz = P.z - z, fz = -Math.cos(P.yaw);
    if (P.z > 47.6 && P.gy < GY + 0.1 && Math.hypot(P.x - x, dz) < 7 && Math.abs(P.x - x) < 1.2 + Math.abs(dz) * 0.7 && fz * (dz > 0 ? -1 : 1) > 0.2) near = PORTALS[2];
    if (P.gy < 0.3 && Math.abs(dz) < 0.3 && Math.abs(P.x - x) < w / 2 - 0.05) through = PORTALS[2];
  }
  portalWays.frame(near, through);
}
// What happens on walking in is the shared code's (client/wwwad-links.js); this is what it needs from the palace.
const portalWays = wwwadPortals({
  sign: document.getElementById('door'),
  identity: () => net.identity(),
  onStep(portal, url) { if (TEST) window.__dbg.portalTaken = url.href; return !(TEST && !TEST.portals); },       // under test, only go when the test asks for it
  onLeave() { $('fade').classList.add('on'); if (document.pointerLockElement) document.exitPointerLock(); net.leave(); },
  onReturn(portal) { $('fade').classList.remove('on'); goTo(PLACES.findIndex((p) => p[0] === portal.back)); },
});
