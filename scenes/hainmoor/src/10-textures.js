
// ===========================================================================
// Textures: everything is painted on canvases at load, so the page needs no image files (bar the two views through its portals).
// World-space UVs are in metres; each texture's `repeat` says how many metres one tile covers.
// ===========================================================================

function canvasTex(w, h, draw, tile, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = Q.anisotropy;
  if (tile) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tile[0], 1 / tile[1]); }
  return t;
}

// Tileable value-noise field, values 0..1.
function noiseField(size, cells, octaves, seed) {
  const out = new Float32Array(size * size); let amp = 1, norm = 0;
  for (let o = 0; o < octaves; o++) {
    const period = cells << o, r = mulberry32(seed + o * 131), grid = new Float32Array(period * period);
    for (let i = 0; i < grid.length; i++) grid[i] = r();
    const k = period / size;
    for (let y = 0; y < size; y++) {
      const fy = y * k, y0 = Math.floor(fy), ty = fy - y0, v = ty * ty * (3 - 2 * ty), ya = (y0 % period) * period, yb = ((y0 + 1) % period) * period;
      for (let x = 0; x < size; x++) {
        const fx = x * k, x0 = Math.floor(fx), tx = fx - x0, u = tx * tx * (3 - 2 * tx), xa = x0 % period, xb = (x0 + 1) % period;
        const a = grid[ya + xa], b = grid[ya + xb], c = grid[yb + xa], d = grid[yb + xb];
        out[y * size + x] += amp * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
      }
    }
    norm += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= norm;
  return out;
}

// Greyscale surface: `lo..hi` brightness driven by a noise field plus per-pixel grain.
function paintField(g, size, field, lo, hi, grain, seed, tint) {
  const img = g.createImageData(size, size), d = img.data, r = mulberry32(seed);
  const tr = tint ? tint[0] : 1, tg = tint ? tint[1] : 1, tb = tint ? tint[2] : 1;
  for (let i = 0; i < size * size; i++) {
    const v = clamp(lo + (hi - lo) * field[i] + (r() - 0.5) * grain, 0, 1) * 255;
    d[i * 4] = v * tr; d[i * 4 + 1] = v * tg; d[i * 4 + 2] = v * tb; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

const T = {};
const M = {};
function std(o) { return new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.95, metalness: 0 }, o)); }
const animated = [];                                    // callbacks run every frame: (time, dt)

function buildTextures() {
  const f512 = noiseField(512, 4, 5, 11), r = mulberry32(41);

  // Moor grass: pale and coarse, near grey so that the terrain's own colours tint it.
  T.grass = canvasTex(512, 512, (g) => {
    paintField(g, 512, f512, 0.6, 1.0, 0.2, 3);
    for (let i = 0; i < 5200; i++) {                                // blades lying every way
      const x = r() * 512, y = r() * 512, a = r() * TAU, l = 3 + r() * 9, v = r();
      g.strokeStyle = v > 0.5 ? `rgba(255,255,240,${0.05 + r() * 0.09})` : `rgba(30,34,20,${0.06 + r() * 0.1})`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5 - l * 0.6); g.stroke();
    }
  }, [5, 5]);

  // Sarsen: grey, pitted, with lichen in pale and mustard patches.
  T.stone = canvasTex(512, 512, (g) => {
    paintField(g, 512, f512, 0.56, 0.95, 0.1, 7);
    for (let i = 0; i < 420; i++) { const x = r() * 512, y = r() * 512, s = 0.6 + r() * r() * 3; g.fillStyle = `rgba(20,22,24,${0.06 + r() * 0.14})`; g.beginPath(); g.ellipse(x, y, s, s * (0.5 + r() * 0.6), r() * PI, 0, TAU); g.fill(); }   // pits
    for (let i = 0; i < 130; i++) {                                 // lichen
      const x = r() * 512, y = r() * 512, s = 4 + r() * 16, k = r();
      const c = k < 0.5 ? '214,218,200' : k < 0.8 ? '196,178,96' : '120,132,104';
      for (let j = 0; j < 7; j++) { g.fillStyle = `rgba(${c},${0.07 + r() * 0.1})`; g.beginPath(); g.ellipse(x + (r() - 0.5) * s, y + (r() - 0.5) * s, s * (0.3 + r() * 0.5), s * (0.25 + r() * 0.4), r() * PI, 0, TAU); g.fill(); }
    }
    g.globalAlpha = 0.1; g.strokeStyle = '#14181c';                 // weathering runs
    for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + r() * 20 - 10, y + 30, x + r() * 30 - 15, y + 70, x + r() * 40 - 20, y + 90 + r() * 60); g.stroke(); }
    g.globalAlpha = 1;
  }, [3.2, 3.2]);

  // A tussock: blades fanning up from the middle of the bottom edge, on a clear ground.
  T.tuft = canvasTex(128, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x0 = w / 2 + (r() - 0.5) * w * 0.6, lean = (r() - 0.5) * w * 0.8, top = h * (0.04 + r() * 0.55), v = 170 + r() * 85;
      g.strokeStyle = `rgba(${v | 0},${v | 0},${(v * 0.92) | 0},1)`; g.lineWidth = 1.6 + r() * 1.6;
      g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + lean * 0.3, h * 0.55, x0 + lean, top); g.stroke();
    }
  });

  // A soft round blot: the shade at the foot of a stone.
  T.blot = canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.clearRect(0, 0, w, h); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function buildMaterials() {
  M.stone = std({ map: T.stone, color: 0xc9cbc4, vertexColors: true });
  M.mossy = std({ map: T.stone, color: 0xb0b5a4, vertexColors: true });                  // the small stones of the ring, and those lying in the grass
  M.turf = std({ map: T.grass, vertexColors: true, roughness: 1 });
  // Inside the barrow no daylight is computed: every surface carries its own light in its vertex colours (see caveLight in 60-stones.js).
  M.cave = new THREE.MeshBasicMaterial({ map: T.stone, vertexColors: true });
  M.dark = new THREE.MeshBasicMaterial({ color: 0x050506 });
  M.shade = new THREE.MeshBasicMaterial({ map: T.blot, color: 0x0c120e, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
