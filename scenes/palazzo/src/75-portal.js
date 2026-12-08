
// ===========================================================================
// The way to Amagasa Street: in the archway under the stair landing, where a
// wall fountain used to be, a sheet of something like standing water. Through
// it, and through the mist on it, the street: night, rain and neon. That is a
// small picture of the other scene, built into the page (see build.mjs).
//
// Walking into the archway navigates the browser to the street's site, as
// clicking a link would (client/wwwad-links.js). The link is written once, here.
// ===========================================================================

const PORTAL = { x: 0, w: 3.2, h: 3.9, y: GY, face: 14.4, z: 12.87 };     // the archway: 3.2 m wide in the wall face at z = 14.4, the sheet at the back of it
// Where it leads. ":8765/" means "this host, port 8765": the street served beside the palace on one machine, which is how
// both are run for now (npm run serve). When the street has an address of its own, write that here instead.
const PORTAL_LINK = { label: 'Amagasa Street', href: (TEST && TEST.portalHref) || ':8765/', arrive: 'catwalk' };       // out by the gate that leads back here

function buildPortal() {
  const { x, w, h, y, face, z } = PORTAL;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPic: { value: null }, uHas: { value: 0 }, uSize: { value: new THREE.Vector2(w, h) } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uHas; uniform vec2 uSize; uniform sampler2D uPic; varying vec2 vUv;
      #include <common>
      float hashP(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float mistP(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hashP(i), hashP(i + vec2(1.0, 0.0)), f.x), mix(hashP(i + vec2(0.0, 1.0)), hashP(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main() {
        vec2 d = vec2((vUv.x - 0.5) * uSize.x, vUv.y * uSize.y);                 // metres from the middle of the sill
        float r = uSize.x * 0.5, spring = uSize.y - r;
        float sd = d.y > spring ? length(d - vec2(0.0, spring)) - r : max(abs(d.x) - r, -d.y);       // how far inside the arch (negative inside)
        float ring = sin(length(d - vec2(0.0, 1.5)) * 7.0 - uTime * 1.6);        // slow rings on the water, out from its middle
        vec2 ripple = (vec2(sin(d.y * 5.0 + uTime * 1.1), cos(d.x * 6.0 + uTime * 0.9)) + ring) * 0.0035;
        vec3 pic = texture2D(uPic, clamp(vUv + ripple, 0.004, 0.996)).rgb * 1.9;
        float mist = mistP(d * 1.3 + vec2(uTime * 0.06, -uTime * 0.1)) * 0.6 + mistP(d * 3.0 - vec2(uTime * 0.13, uTime * 0.04)) * 0.4;       // mist drifting over it,
        mist = clamp(mist * mist * 0.6 + smoothstep(-0.75, 0.0, sd) * 0.75, 0.0, 1.0);                                                  // thickest at the stone
        const vec3 veil = vec3(0.42, 0.4, 0.75);
        vec3 col = mix(veil * 0.7, mix(pic, veil * 0.55, mist * 0.7), uHas);     // until the picture has loaded, only the veil
        col += veil * (0.06 * ring + 0.1) * smoothstep(-0.5, 0.0, sd);           // a little light on the water itself
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pic = new THREE.TextureLoader().load(PORTAL_PICTURE, () => { mat.uniforms.uHas.value = 1; });
  pic.colorSpace = THREE.SRGBColorSpace; mat.uniforms.uPic.value = pic;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(x, y + h / 2, z), mat); sheet.layers.set(1); scene.add(sheet);       // the wall hides its square corners

  // Its light on the paving in front of it: the one cold light in a warm garden.
  const spillMat = new THREE.ShaderMaterial({ uniforms: { uTime: mat.uniforms.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec2 vUv;
      void main() { vec2 q = vec2((vUv.x - 0.5) * 2.0, 1.0 - vUv.y); float a = smoothstep(1.0, 0.0, length(q * vec2(1.0, 0.9))) * (0.85 + 0.15 * sin(uTime * 1.6));
        gl_FragColor = vec4(vec3(0.3, 0.26, 0.6) * a * a * 0.5, 1.0); }` });
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.6).rotateX(-PI / 2).translate(x, y + 0.02, z + 1.8), spillMat); spill.layers.set(1); spill.renderOrder = 2; scene.add(spill);
  animated.push((t) => { mat.uniforms.uTime.value = t; });

  // The name of the place, cut into a tablet over the keystone.
  const tablet = canvasTex(512, 96, (g, cw, ch) => {
    g.fillStyle = '#d9d0bc'; g.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? '70,62,48' : '255,250,238'},${0.03 + (i * 7 % 5) * 0.012})`; g.fillRect((i * 193) % cw, (i * 71) % ch, 2 + (i % 3), 1 + (i % 2)); }       // the grain of the stone
    g.strokeStyle = 'rgba(70,60,46,0.55)'; g.lineWidth = 2; g.strokeRect(7, 7, cw - 14, ch - 14);
    g.font = '600 46px "Bodoni Moda", Didot, "Bodoni 72", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    try { g.letterSpacing = '5px'; } catch (err) { /* older browsers: closer letters */ }
    g.fillStyle = 'rgba(255,252,244,0.7)'; g.fillText('AMAGASA-DŌRI', cw / 2 + 1.5, ch / 2 + 4.5);       // the lit lower edge of each cut
    g.fillStyle = '#3d3528'; g.fillText('AMAGASA-DŌRI', cw / 2, ch / 2 + 3);
  });
  slab('stone', x - 1.32, x + 1.32, y + 4.52, y + 5.1, face, face + 0.07, { d: true });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.47).translate(x, y + 4.81, face + 0.075), std({ map: tablet, roughness: 0.9 })); plate.layers.set(1); scene.add(plate);
}

// Called every frame while walking: say where the archway leads as the visitor comes up to it, and take them there when they walk in.
let portalLeaving = false, portalUrl;
function portalFrame() {
  if (portalLeaving) return;
  const { x, w, y, face } = PORTAL, garden = Math.abs(P.gy - y) < 0.3, out = P.z - face;      // out: how far in front of the wall; negative is inside the archway
  const door = $('door'), close = garden && out < 7 && Math.abs(P.x - x) < 4 + out * 0.4;
  if (close !== door.classList.contains('on')) {
    if (portalUrl === undefined) portalUrl = wwwadPortalUrl(PORTAL_LINK.href, {});
    door.textContent = portalUrl ? 'To ' + PORTAL_LINK.label + ' · ' + portalUrl.host : 'The way to ' + PORTAL_LINK.label + ' is closed';       // as a browser shows where a link goes
    door.classList.toggle('on', close);
  }
  if (garden && out < -0.55 && Math.abs(P.x - x) < w / 2) stepThrough();
}
function stepThrough() {
  let name = null, colour = null;                           // who they were at the last site, if they came from one: handed on, since the palace does not ask
  try { name = localStorage.getItem('wwwad.name'); colour = localStorage.getItem('wwwad.colour'); } catch (err) { /* private mode: nothing was kept */ }
  const url = wwwadPortalUrl(PORTAL_LINK.href, { arrive: PORTAL_LINK.arrive, name, colour });
  if (!url) return;                                         // this page was opened from a file: there is no other site to go to
  portalLeaving = true;
  if (TEST) window.__dbg.portalTaken = url.href;
  if (TEST && !TEST.portals) return;                        // under test, only go when the test asks for it
  $('fade').classList.add('on');
  if (document.pointerLockElement) document.exitPointerLock();
  setTimeout(() => location.assign(url.href), 280);
}
// Coming back with the browser's Back button can bring this page back exactly as it was left: faded out, in the archway.
addEventListener('pageshow', (e) => { if (e.persisted && portalLeaving) { portalLeaving = false; $('fade').classList.remove('on'); goTo(PLACES.findIndex((p) => p[0] === 'Fountain garden')); } });
