
// ===========================================================================
// Sky, sun and lake
// ===========================================================================

const skyUniforms = {
  uSun: { value: SUN.clone() },
  uNoise: { value: null },
  uTime: { value: 0 },
  uHaze: { value: new THREE.Color().copy(HAZE) },
  uEnv: { value: 0 },                                 // 1 while baking the ambient light map: no sun disc, ground bounce below
};
const SKY_VERT = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 mv = modelViewMatrix * vec4(position, 0.0);   // rotation only: the dome is always centred on the eye
    gl_Position = projectionMatrix * vec4(mv.xyz, 1.0);
    gl_Position.z = gl_Position.w;                     // and always at the far plane
  }`;
const SKY_FRAG = /* glsl */`
  uniform vec3 uSun; uniform sampler2D uNoise; uniform float uTime; uniform vec3 uHaze; uniform float uEnv;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float up = max(d.y, 0.0);
    float sunAmt = max(dot(d, uSun), 0.0);
    float flat_ = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0);

    // clear-sky gradient: deep blue overhead; the horizon is cool away from the sun and gold beneath it
    vec3 zenith = vec3(0.06, 0.17, 0.47), mid = vec3(0.19, 0.40, 0.76);
    vec3 horizon = mix(vec3(0.50, 0.64, 0.80), vec3(1.28, 0.76, 0.34), pow(flat_, 2.2));
    vec3 col = mix(mid, zenith, smoothstep(0.0, 0.7, up));
    col = mix(col, horizon, pow(1.0 - up, 4.0));
    col += vec3(1.0, 0.55, 0.22) * pow(sunAmt, 6.0) * 0.38 * (1.0 - up * 0.5);

    // clouds: two scales of drifting noise on a flat layer far overhead
    vec2 cuv = d.xz / (up + 0.11);
    float n = texture2D(uNoise, cuv * 0.045 + vec2(uTime * 0.0007, 0.0)).r * 0.56
            + texture2D(uNoise, cuv * 0.13 + vec2(0.0, uTime * 0.0011)).r * 0.28
            + texture2D(uNoise, cuv * 0.41 + vec2(uTime * 0.0016, 0.0)).r * 0.16;
    float cover = smoothstep(0.575, 0.70, n) * smoothstep(0.015, 0.16, d.y) * 0.82;
    vec3 lit = mix(vec3(0.92, 0.92, 0.96), vec3(1.6, 1.12, 0.72), pow(sunAmt, 2.0));
    vec3 shade = mix(vec3(0.50, 0.58, 0.74), vec3(1.0, 0.62, 0.42), pow(sunAmt, 3.0));
    col = mix(col, mix(shade, lit, smoothstep(0.56, 0.86, n)), cover);

    // the sun: a small hot disc inside two widening haloes
    float disc = smoothstep(0.99991, 0.99996, sunAmt);
    vec3 glow = vec3(1.0, 0.86, 0.62) * (pow(sunAmt, 5000.0) * 7.0 + pow(sunAmt, 500.0) * 1.1 + pow(sunAmt, 50.0) * 0.28);
    col += (1.0 - uEnv) * (glow + vec3(1.0, 0.95, 0.86) * disc * 60.0) * (1.0 - cover * 0.75);

    // below the horizon: haze for the eye, soft ground bounce for the ambient bake
    vec3 below = mix(uHaze * 0.92, vec3(0.30, 0.28, 0.22), uEnv);
    col = mix(col, below, smoothstep(0.0, -0.035, d.y));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

let sunLight, water, skyMesh, mirrorEvery = TOUCH && !TEST ? 2 : 1;

function buildSky() {
  skyUniforms.uNoise.value = T.cloud;
  const geo = new THREE.SphereGeometry(1, 48, 24);
  const mat = new THREE.ShaderMaterial({ uniforms: skyUniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false });
  skyMesh = new THREE.Mesh(geo, mat); skyMesh.frustumCulled = false; skyMesh.renderOrder = -1000;
  scene.add(skyMesh);

  // Bake the same sky (minus the sun disc) into the ambient light for every surface.
  const envScene = new THREE.Scene(), envMat = mat.clone();
  envMat.uniforms = THREE.UniformsUtils.clone(skyUniforms); envMat.uniforms.uNoise.value = T.cloud; envMat.uniforms.uEnv.value = 1;
  const envMesh = new THREE.Mesh(geo, envMat); envMesh.frustumCulled = false; envScene.add(envMesh);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.03).texture;
  scene.environmentIntensity = 0.9;
  pmrem.dispose(); envMat.dispose();

  sunLight = new THREE.DirectionalLight(0xffd8a6, 3.5);
  const tgt = new THREE.Vector3(0, 4, -6);
  sunLight.position.copy(SUN).multiplyScalar(420).add(tgt); sunLight.target.position.copy(tgt);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(Q.shadowSize, Q.shadowSize);
  const sc = sunLight.shadow.camera; sc.left = -88; sc.right = 88; sc.top = 88; sc.bottom = -88; sc.near = 200; sc.far = 640; sc.updateProjectionMatrix();
  sunLight.shadow.bias = -0.0006; sunLight.shadow.normalBias = 0.06; sunLight.shadow.radius = 2.2;
  scene.add(sunLight, sunLight.target);
}

function buildWater() {
  water = new Water(new THREE.PlaneGeometry(40000, 40000), {
    textureWidth: Q.reflection, textureHeight: Q.reflection, waterNormals: T.ripples,
    sunDirection: SUN.clone(), sunColor: 0xffdcae, waterColor: 0x114a5b, distortionScale: 1.5, fog: true, clipBias: 0.002,
  });
  water.rotation.x = -PI / 2; water.position.y = 0;
  water.material.uniforms.size.value = 4.2;
  // The stock shader smears reflections hard at close range (it was written for open sea seen from a height); cap that.
  const fs = water.material.fragmentShader, capped = fs.replace('1.0 / distance', '1.0 / max( distance, 30.0 )');
  if (capped === fs) console.warn('water shader patch did not apply');
  water.material.fragmentShader = capped;
  // The mirror image costs a second pass over the scene: phones refresh it every other frame, struggling ones less often.
  const draw = water.onBeforeRender; let tick = 0;
  water.onBeforeRender = function (...args) { if (tick++ % mirrorEvery === 0) draw.apply(this, args); };
  scene.add(water);
}
