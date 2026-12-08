import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------
// Hainmoor: a slight rise on a grassy moor in fog, with a henge on it, a barrow
// off to one side, and a ring of small stones round the lot. Everything is
// made by this page when it opens. Units are metres. +Y is up; north is -Z.
//
// The helpers, the walking and the visitors are copies from the palace
// (scenes/palazzo), kept recognisably parallel until the shared walking library
// is extracted (docs/DESIGN.md, decision 16).
// ---------------------------------------------------------------------------

const TEST = window.__HAINMOOR_TEST__ || null;       // set only by the headless test harness
const canvas = document.getElementById('view');
const TOUCH = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const Q = {                                          // quality tier: phones get the lighter one
  maxPixelRatio: TOUCH ? 1.75 : 2,
  terrainN: TOUCH ? 150 : 200,
  anisotropy: TOUCH ? 4 : 8,
  tufts: TOUCH ? 20000 : 40000,
};
if (TEST) Object.assign(Q, { maxPixelRatio: 1 }, TEST.q || {});

// --- small maths helpers ------------------------------------------------------
const PI = Math.PI, TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smax = (a, b, k) => { const h = Math.max(0, 1 - Math.abs(a - b) / k); return Math.max(a, b) + h * h * k * 0.25; };

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261206);                   // one seeded stream: the scene is the same on every load
const rr = (a, b) => a + (b - a) * rand();
const pick = (arr) => arr[(rand() * arr.length) | 0];

// --- gradient noise -----------------------------------------------------------
const _perm = new Uint8Array(512);
{
  const p = new Uint8Array(256); for (let i = 0; i < 256; i++) p[i] = i;
  const r = mulberry32(977);
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = p[i]; p[i] = p[j]; p[j] = t; }
  for (let i = 0; i < 512; i++) _perm[i] = p[i & 255];
}
const _gx = [1, -1, 1, -1, 1, -1, 0, 0], _gy = [1, 1, -1, -1, 0, 0, 1, -1];
function noise2(x, y) {                               // Perlin noise, roughly in [-1, 1]
  const X = Math.floor(x), Y = Math.floor(y), xf = x - X, yf = y - Y, xi = X & 255, yi = Y & 255;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const a = _perm[xi + _perm[yi]] & 7, b = _perm[xi + 1 + _perm[yi]] & 7;
  const c = _perm[xi + _perm[yi + 1]] & 7, d = _perm[xi + 1 + _perm[yi + 1]] & 7;
  const n00 = _gx[a] * xf + _gy[a] * yf, n10 = _gx[b] * (xf - 1) + _gy[b] * yf;
  const n01 = _gx[c] * xf + _gy[c] * (yf - 1), n11 = _gx[d] * (xf - 1) + _gy[d] * (yf - 1);
  const p = n00 + u * (n10 - n00), q = n01 + u * (n11 - n01);
  return (p + v * (q - p)) * 1.5;
}
function fbm(x, y, oct = 5) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f); n += a; a *= 0.5; f *= 2.02; }
  return s / n;
}
function ridged(x, y, oct = 5) {                      // 0..1, sharp crests: used for mountain ridgelines
  let a = 0.5, f = 1, s = 0, n = 0, prev = 1;
  for (let i = 0; i < oct; i++) {
    let r = 1 - Math.abs(noise2(x * f, y * f)); r *= r;
    s += a * r * prev; prev = clamp(r * 1.6, 0, 1); n += a; a *= 0.5; f *= 2.07;
  }
  return s / n;
}

// --- renderer, scene, camera ----------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
let pixelRatio = Math.min(window.devicePixelRatio || 1, Q.maxPixelRatio);
renderer.setPixelRatio(pixelRatio);

// The fog is the scene's sky, its horizon and its edge. With this density a stone 30 m off is clear, one 60 m off is a
// shadow, and nothing shows at 100 m. Past the ring of small stones it closes in (see fogFrame in 50-sky.js).
const scene = new THREE.Scene();
const FOG = new THREE.Color(0xb4bcbc), FOG_DENSITY = 0.02;
scene.fog = new THREE.FogExp2(FOG, FOG_DENSITY);
scene.background = FOG;

const camera = new THREE.PerspectiveCamera(60, 1, 0.2, 500);
camera.rotation.order = 'YXZ';
camera.layers.enable(1);                             // layer 1 = small detail (kept from the palace, where the lake's reflection skips it)

// Where the light comes from: a sun nobody can see, low in the south-east behind the fog.
const SUN = new THREE.Vector3(0.45, 0.62, 0.64).normalize();

// --- the lie of the land ----------------------------------------------------------
const RING = 72;                                     // radius of the ring of small stones
const EDGE = 86;                                     // nobody walks further out than this
