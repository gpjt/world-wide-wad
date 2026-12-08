
// ===========================================================================
// Sky and light. There is no sky to speak of: fog in every direction, a little
// paler overhead and where the sun must be. The light is the fog's own, soft
// from all sides, with a faint lean from the south-east so that a stone has a
// bright side and a dull one.
// ===========================================================================

const FOG_SEEN = new THREE.Color().copy(FOG).convertLinearToSRGB();     // the fog's colour as it reaches the screen, for shaders that mix it in themselves
const fogNow = { value: FOG_DENSITY };                                    // the fog's density this frame, shared with those shaders
let skyMat;

function buildSky() {
  skyMat = new THREE.ShaderMaterial({
    uniforms: { uFog: { value: FOG_SEEN }, uSun: { value: SUN }, uClose: { value: 0 } },
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = position;
        vec4 mv = modelViewMatrix * vec4(position, 0.0);   // rotation only: the dome is always centred on the eye
        gl_Position = projectionMatrix * vec4(mv.xyz, 1.0);
        gl_Position.z = gl_Position.w;                     // and always at the far plane
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uFog; uniform vec3 uSun; uniform float uClose; varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        vec3 col = mix(uFog, vec3(0.80, 0.83, 0.84), smoothstep(0.04, 0.85, d.y) * 0.75);       // thinner overhead
        col += vec3(0.11, 0.10, 0.07) * pow(max(dot(d, uSun), 0.0), 5.0);                           // a brightness, not a sun
        gl_FragColor = vec4(mix(col, uFog, uClose), 1.0);                                           // already as the screen wants it: the fog's own colour at the horizon, exactly
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), skyMat); dome.frustumCulled = false; dome.renderOrder = -1000; scene.add(dome);

  scene.add(new THREE.HemisphereLight(0xe2e8ea, 0x59604c, 2.1));
  const sun = new THREE.DirectionalLight(0xfff1dd, 0.75); sun.position.copy(SUN).multiplyScalar(100); scene.add(sun);
}

// Called every frame once the camera is placed. The fog breathes a little; and past the ring of small stones it closes in, until
// at the edge of the place there is nothing to see but the grass underfoot. That, not a wall, is what turns a visitor back.
function fogFrame() {
  const r = Math.hypot(camera.position.x, camera.position.z), close = smoothstep(RING - 1, EDGE, r);
  const breath = REDUCED ? 1 : 1 + 0.09 * Math.sin(clock * 0.23) + 0.05 * Math.sin(clock * 0.091 + 2);
  scene.fog.density = fogNow.value = FOG_DENSITY * breath + close * close * 0.17;
  skyMat.uniforms.uClose.value = close;
}
