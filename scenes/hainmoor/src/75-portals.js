
// ===========================================================================
// The three ways out. In the arch of the great trilithon, the palace: pale, seen
// through the fog and hard to tell from it until you are close. At the end of
// the barrow's passage, the street: night and neon in the last doorway, bright
// enough to be seen from the mound's door. Between the stones of the lesser
// trilithon at the north-west of the horseshoe, Nerathis: sea-green, and
// moving as water moves. Each is a small picture of the other
// scene, built into the page (see build.mjs), behind moving mist.
//
// Walking into either navigates the browser to that site, as clicking a link
// would (client/wwwad-links.js). The links are written once, here.
// ===========================================================================

// Where each portal leads comes from WWWAD_SITES, written into the page when it is built (scripts/sites.mjs): the other sites' ports on this machine by default, their real addresses for the deployed build.
const PORTAL_HREF = (TEST && TEST.portalHref) || {};
const PORTALS = [
  { key: 'lariano', label: 'Palazzo Lariano', href: PORTAL_HREF.lariano || WWWAD_SITES.palazzo, arrive: 'hainmoor-door', back: 'Lariano gate' },
  { key: 'amagasa', label: 'Amagasa Street', href: PORTAL_HREF.amagasa || WWWAD_SITES.amagasa, arrive: 'hainmoor-gate', back: 'Barrow chamber' },
  { key: 'nerathis', label: 'Nerathis', href: PORTAL_HREF.nerathis || WWWAD_SITES.nerathis, arrive: 'hainmoor-door', back: 'Nerathis gate' },
];
// The lesser trilithon that leads to Nerathis: where it stands, the way out through it (nx, nz) and the way across it (tx, tz).
const SEA = (() => { const a = HENGE.sea.deg * PI / 180, yaw = -a; return { x: Math.sin(a) * HENGE.inner, z: -Math.cos(a) * HENGE.inner, nx: Math.sin(a), nz: -Math.cos(a), tx: Math.cos(yaw), tz: -Math.sin(yaw), yaw, w: HENGE.sea.w, h: HENGE.sea.top }; })();
const GATE = { x: 0, z: -HENGE.inner, w: HENGE.gate.w, h: HENGE.gate.top };            // the arch of the great trilithon
const DOOR = { x: BARROW.end + 0.12, z: BARROW.cz, w: 1.5, h: 2.15 };                   // the doorway in the chamber's end wall

const PORTAL_VERT = /* glsl */`
  varying vec2 vUv; varying float vDepth;
  void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;
const PORTAL_FRAG = /* glsl */`
  uniform float uTime; uniform float uHas; uniform float uNeon; uniform float uFogD; uniform float uAspect; uniform vec2 uSize; uniform vec2 uDoor; uniform vec3 uFogC; uniform sampler2D uPic;
  varying vec2 vUv; varying float vDepth;
  float hashP(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float mistP(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hashP(i), hashP(i + vec2(1.0, 0.0)), f.x), mix(hashP(i + vec2(0.0, 1.0)), hashP(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main() {
    vec2 d = vec2((vUv.x - 0.5) * uSize.x, vUv.y * uSize.y);                       // metres from the middle of the sill
    vec2 q = d + vec2(sin(d.y * 3.0 + uTime * 0.8), cos(d.x * 4.0 + uTime * 0.7)) * 0.012;       // the picture swims a little, as if seen through moving air
    float tall = max(uDoor.y, uDoor.x / uAspect);                                    // the picture fills the doorway, cut down to its middle
    vec3 pic = texture2D(uPic, clamp(vec2(0.5 + q.x / (tall * uAspect), 0.5 + (q.y - uDoor.y * 0.5) / tall), 0.004, 0.996)).rgb;
    float mist = mistP(d * 1.3 + vec2(uTime * 0.05, -uTime * 0.08)) * 0.6 + mistP(d * 3.1 - vec2(uTime * 0.1, uTime * 0.04)) * 0.4;
    vec3 col; float alpha; float fogD = uFogD;
    if (uNeon > 1.5) {
      // Nerathis: sunlit water standing upright between the stones, with the light moving in it.
      float caust = 0.5 + 0.5 * sin(d.x * 5.0 + uTime * 1.1 + sin(d.y * 3.0 + uTime * 0.7) * 1.5);
      float m = clamp(mist * mist * 1.5, 0.0, 1.0);
      col = mix(pic * 1.08 + vec3(0.08, 0.24, 0.22) * caust * 0.4, uFogC, 0.1 + 0.3 * m);
      alpha = uHas * (0.94 - 0.3 * m) * smoothstep(-0.1, 0.7, d.y) * smoothstep(uDoor.y + 0.15, uDoor.y - 0.6, d.y);
      fogD *= 0.7;
    } else if (uNeon < 0.5) {
      // The palace: daylight from somewhere else, most of its colour lost to the fog on this side.
      float lum = dot(pic, vec3(0.3, 0.5, 0.2));
      vec3 p = mix(vec3(lum), pic, 0.6) * 1.05 + vec3(0.16, 0.14, 0.09);
      float m = clamp(mist * mist * 1.7, 0.0, 1.0);
      col = mix(p, uFogC * 1.06, 0.3 + 0.45 * m);
      alpha = uHas * (0.82 - 0.42 * m) * smoothstep(-0.1, 0.9, d.y) * smoothstep(uDoor.y + 0.15, uDoor.y - 0.6, d.y);       // thinning into the grass at its foot, and under the lintel
    } else {
      // The street: a lit screen's worth of night, with the flicker of signs out of sight.
      float flick = 0.88 + 0.12 * step(0.3, hashP(vec2(floor(uTime * 11.0), 3.0))) * (0.9 + 0.1 * sin(uTime * 37.0));
      float edge = min(uDoor.x * 0.5 - abs(d.x), min(d.y, uDoor.y - d.y));           // metres in from the frame
      col = mix(vec3(0.22, 0.03, 0.16), pic * 1.25 + vec3(0.03, 0.0, 0.04), uHas) * flick;
      col = mix(col, vec3(0.75, 0.2, 0.9), clamp(mist * mist * 0.35, 0.0, 1.0));
      col += mix(vec3(1.0, 0.16, 0.55), vec3(0.1, 0.85, 1.0), 0.5 + 0.5 * sin(d.y * 2.6 + uTime * 0.7)) * exp(-max(edge, 0.0) * 11.0) * 0.6 * flick;
      alpha = 1.0; fogD *= 0.45;                                                      // it carries further through the fog than grey stone does
    }
    float fog = 1.0 - exp(-fogD * fogD * vDepth * vDepth);
    gl_FragColor = vec4(mix(col, uFogC, fog), alpha * (uNeon < 0.5 ? 1.0 - fog * 0.6 : 1.0));       // written as the screen wants it, like the sky
  }`;

const portalClock = { value: 0 };
function portalSheet(picture, aspect, w, h, doorW, doorH, neon) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: portalClock, uPic: { value: null }, uHas: { value: 0 }, uNeon: { value: neon === true ? 1 : neon || 0 },       // 0: the palace, 1: the street, 2: Nerathis
      uFogD: fogNow, uFogC: { value: FOG_SEEN }, uAspect: { value: aspect },
      uSize: { value: new THREE.Vector2(w, h) }, uDoor: { value: new THREE.Vector2(doorW, doorH) } },
    transparent: neon !== true, depthWrite: neon === true, side: THREE.DoubleSide, vertexShader: PORTAL_VERT, fragmentShader: PORTAL_FRAG });
  const pic = new THREE.TextureLoader().load(picture, () => { mat.uniforms.uHas.value = 1; });
  pic.colorSpace = THREE.NoColorSpace; mat.uniforms.uPic.value = pic;                 // the shader writes screen colours itself, so the picture is used as it is
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), mat); mesh.layers.set(1); mesh.renderOrder = 2; scene.add(mesh); return mesh;
}

function buildPortals() {
  // In the henge the sheet is wider and taller than the arch: the stones themselves cut it to shape.
  const gate = portalSheet(PICTURE_PALAZZO, 216 / 450, GATE.w + 1.4, GATE.h + 0.5, GATE.w + 0.5, GATE.h, false);
  gate.position.set(GATE.x, terrainHeight(GATE.x, GATE.z) - 0.25, GATE.z);
  const sea = portalSheet(PICTURE_NERATHIS, 328 / 400, SEA.w + 1.4, SEA.h + 0.5, SEA.w + 0.5, SEA.h, 2);
  sea.rotation.y = SEA.yaw; sea.position.set(SEA.x, terrainHeight(SEA.x, SEA.z) - 0.25, SEA.z);
  const door = portalSheet(PICTURE_AMAGASA, 328 / 400, DOOR.w + 0.9, DOOR.h + 0.3, DOOR.w + 0.9, DOOR.h + 0.3, true);
  door.rotation.y = -PI / 2; door.position.set(DOOR.x, BY, DOOR.z);

  // The street's light on the air of the chamber: a soft glow in front of the doorway that flickers with it.
  const glowMat = new THREE.MeshBasicMaterial({ map: T.blot, color: 0xff3aa0, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), glowMat); glow.rotation.y = -PI / 2; glow.position.set(DOOR.x - 0.25, BY + 1.15, DOOR.z); glow.layers.set(1); glow.renderOrder = 3; scene.add(glow);

  // Motes of pale light that rise in the arch of the gate and drift out of it: the one thing about it that moves enough to catch the eye.
  const N = 46, seed = new Float32Array(N * 4), pos = new Float32Array(N * 3), gy = terrainHeight(GATE.x, GATE.z);
  for (let i = 0; i < N; i++) { const a = (i * 0.618034) % 1, b = (i * 0.754877) % 1; seed.set([GATE.x + (a - 0.5) * 1.5, GATE.z + (b - 0.5) * 2.4, (i * 0.381966) % 1, 0.03 + ((i * 7) % 11) * 0.003], i * 4); }
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const moteMat = new THREE.ShaderMaterial({ uniforms: { uTime: portalClock, uY: { value: gy }, uScale: { value: 1 }, uFogD: fogNow }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec4 aSeed; uniform float uTime; uniform float uY; uniform float uScale; uniform float uFogD; varying float vA;
      void main() {
        float t = fract(aSeed.z + uTime * aSeed.w), ph = aSeed.z * 50.0;        // each one's slow climb, over and over
        vec3 p = vec3(aSeed.x + sin(uTime * 0.5 + ph) * 0.2, uY + 0.2 + t * 5.6, aSeed.y + cos(uTime * 0.4 + ph * 1.3) * 0.3);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uScale * (0.05 + 0.035 * aSeed.z) / max(0.3, -mv.z);
        vA = sin(t * 3.14159) * (0.45 + 0.55 * sin(uTime * (1.5 + aSeed.z * 2.0) + ph)) * exp(-uFogD * uFogD * mv.z * mv.z * 0.5);
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.93, 0.74) * smoothstep(0.5, 0.0, d) * max(vA, 0.0) * 0.85, 1.0); }` });
  const motes = new THREE.Points(moteGeo, moteMat); motes.frustumCulled = false; motes.layers.set(1); motes.renderOrder = 3; scene.add(motes);
  animated.push((t) => {
    portalClock.value = t; moteMat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360));       // so a mote is the same size in the world on any screen
    glowMat.opacity = REDUCED ? 0.16 : 0.14 + 0.05 * Math.sin(t * 2.1) + 0.03 * Math.sin(t * 7.3);
  });
}

// Called every frame while walking: say where a portal leads as the visitor comes up to it, and take them there when they walk in.
function portalFrame() {
  if (portalWays.leaving) return;
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);        // the way the visitor is facing
  let near = null, through = null;
  // the gate can be walked into from either side
  const gz = P.z - GATE.z, onHill = Math.abs(P.gy - terrainHeight(P.x, P.z)) < 0.3;
  if (onHill && Math.abs(gz) < 10 && Math.abs(P.x - GATE.x) < 2.5 + Math.abs(gz) * 0.5 && fz * (gz > 0 ? -1 : 1) > 0.2) near = PORTALS[0];       // near it and facing it, not with their back to it having just arrived
  if (onHill && Math.abs(gz) < 0.3 && Math.abs(P.x - GATE.x) < GATE.w / 2 - 0.1) through = PORTALS[0];
  // the lesser trilithon, which can be walked into from either side
  const sx = P.x - SEA.x, sz = P.z - SEA.z, out = sx * SEA.nx + sz * SEA.nz, across = Math.abs(sx * SEA.tx + sz * SEA.tz);
  // The two trilithons stand close, and someone inside the horseshoe can be near both: the one they are looking toward is the one named.
  const toward = (x, z) => { const dx = x - P.x, dz = z - P.z; return (fx * dx + fz * dz) / Math.max(Math.hypot(dx, dz), 0.01); };
  if (onHill && Math.abs(out) < 8 && across < 1.6 + Math.abs(out) * 0.5 && (fx * SEA.nx + fz * SEA.nz) * (out > 0 ? -1 : 1) > 0.2 && !(near && toward(GATE.x, GATE.z) > toward(SEA.x, SEA.z))) near = PORTALS[2];
  if (onHill && Math.abs(out) < 0.3 && across < SEA.w / 2 - 0.1) through = PORTALS[2];
  // the doorway is at the end of the barrow: named from the mound's door inward
  const under = P.gy < BY + 1 && Math.abs(P.z - BARROW.cz) < 3, dx = P.x - BARROW.face;
  if (under && dx > -9 && P.x < BARROW.end && Math.abs(P.z - BARROW.cz) < (dx > 0 ? 3 : 1.5 - dx * 0.4) && fx > 0.2) near = PORTALS[1];
  if (under && P.x > BARROW.end - 0.75 && Math.abs(P.z - DOOR.z) < DOOR.w / 2 + 0.1) through = PORTALS[1];
  portalWays.frame(near, through);
}
// What happens on walking in is the shared code's (client/wwwad-links.js); this is what it needs from the moor.
const portalWays = wwwadPortals({
  sign: document.getElementById('door'),
  identity: () => net.identity(),
  onStep(portal, url) { if (TEST) window.__dbg.portalTaken = url.href; return !(TEST && !TEST.portals); },       // under test, only go when the test asks for it
  onLeave() { $('fade').classList.add('on'); if (document.pointerLockElement) document.exitPointerLock(); net.leave(); },
  onReturn(portal) { $('fade').classList.remove('on'); goTo(PLACES.findIndex((p) => p[0] === portal.back)); },
});
