
// ===========================================================================
// Textures: everything is painted on canvases at load, so the page needs no image files.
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

function buildTextures() {
  const f512 = noiseField(512, 4, 5, 11), f256 = noiseField(256, 4, 4, 23);

  // Lime plaster: near-white, softly mottled. The facade colour comes from the material.
  T.plaster = canvasTex(512, 512, (g) => {
    paintField(g, 512, f512, 0.84, 1.0, 0.05, 1);
    g.globalAlpha = 0.05; g.fillStyle = '#5a4a36';                 // faint rain streaks
    const r = mulberry32(5);
    for (let i = 0; i < 46; i++) g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 30 + r() * 110);
    g.globalAlpha = 1;
  }, [3.2, 3.2]);

  T.plasterFine = canvasTex(256, 256, (g) => { paintField(g, 256, f256, 0.93, 1.0, 0.025, 12); }, [4, 4]);

  // Land cover seen from afar: mottled, with crown-sized dabs so wooded slopes read as woods.
  T.land = canvasTex(512, 512, (g) => {
    paintField(g, 512, f512, 0.6, 1.0, 0.1, 14);
    const r = mulberry32(19);
    for (let i = 0; i < 900; i++) {
      const x = r() * 512, y = r() * 512, rad = 7 + r() * 13, dark = r() < 0.6;
      for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
        const gr = g.createRadialGradient(x + ox - rad * 0.3, y + oy - rad * 0.3, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, dark ? 'rgba(20,34,18,0.34)' : 'rgba(255,255,230,0.26)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
  }, [150, 150]);

  // Dressed stone for trim, columns and balustrades.
  T.stone = canvasTex(512, 512, (g) => {
    paintField(g, 512, f512, 0.8, 1.0, 0.07, 2);
    const r = mulberry32(8); g.fillStyle = 'rgba(70,60,48,0.16)';
    for (let i = 0; i < 520; i++) g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }, [2.4, 2.4]);

  // Rustication: four channelled courses per tile, with staggered joints.
  T.rustic = canvasTex(512, 512, (g) => {
    paintField(g, 512, f512, 0.78, 0.98, 0.06, 3);
    const r = mulberry32(31);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      for (let col = 0; col < 2; col++) {                              // slight tone shift per block
        const x = ((col * 256) + (row % 2) * 128) % 512;
        g.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '60,48,36'},${0.03 + r() * 0.05})`;
        g.fillRect(x, y, 256, 128); if (x + 256 > 512) g.fillRect(x - 512, y, 256, 128);
        g.fillStyle = 'rgba(40,32,24,0.5)'; g.fillRect(x - 2, y, 5, 128);
        g.fillStyle = 'rgba(255,252,244,0.35)'; g.fillRect(x + 3, y, 3, 128);
      }
      g.fillStyle = 'rgba(38,30,22,0.55)'; g.fillRect(0, y, 512, 7);    // shadowed groove
      g.fillStyle = 'rgba(255,252,244,0.4)'; g.fillRect(0, y + 7, 512, 4);
    }
  }, [2.0, 2.0]);

  // Terrace paving: stone flags in running bond.
  T.paving = canvasTex(512, 512, (g) => {
    paintField(g, 512, f512, 0.82, 0.98, 0.05, 4);
    const r = mulberry32(17);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        const x = (col * 256 + (row % 2) * 128) % 512, y = row * 128;
        g.fillStyle = `rgba(${r() < 0.5 ? '255,248,236' : '70,60,50'},${0.04 + r() * 0.09})`;
        g.fillRect(x, y, 256, 128); if (x + 256 > 512) g.fillRect(x - 512, y, 256, 128);
        g.fillStyle = 'rgba(52,44,36,0.55)'; g.fillRect(x, y, 3, 128);
      }
      g.fillStyle = 'rgba(52,44,36,0.55)'; g.fillRect(0, row * 128, 512, 3);
    }
  }, [3.0, 3.0]);

  // Hall floor: white marble and grey-blue Bardiglio, laid on the diagonal by the material.
  T.checker = canvasTex(512, 512, (g) => {
    const cols = ['#f2ecdf', '#8f9597'];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = cols[(i + j) % 2]; g.fillRect(i * 256, j * 256, 256, 256); }
    const r = mulberry32(41);
    for (let i = 0; i < 70; i++) {                                      // veining
      g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '80,86,96'},${0.03 + r() * 0.07})`; g.lineWidth = 1 + r() * 3;
      let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += (r() - 0.35) * 110; y += (r() - 0.4) * 60; g.lineTo(x, y); }
      g.stroke();
    }
    g.fillStyle = 'rgba(60,56,52,0.5)'; g.fillRect(0, 0, 512, 2); g.fillRect(0, 256, 512, 2); g.fillRect(0, 0, 2, 512); g.fillRect(256, 0, 2, 512);
  }, [1.7, 1.7]);
  T.checker.rotation = PI / 4;

  // Terracotta pan tiles: channels run down the slope (texture v).
  T.roof = canvasTex(256, 256, (g) => {
    const r = mulberry32(53), cols = ['#b9643f', '#c57648', '#a85639', '#cc8455', '#b06042', '#bd6d47'];
    for (let c = 0; c < 4; c++) for (let row = 0; row < 4; row++) {
      const x = c * 64, y = row * 64;
      g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(x, y, 64, 64);
      const gr = g.createLinearGradient(x, 0, x + 64, 0);
      gr.addColorStop(0, 'rgba(40,16,8,0.55)'); gr.addColorStop(0.22, 'rgba(40,16,8,0)'); gr.addColorStop(0.5, 'rgba(255,220,180,0.22)');
      gr.addColorStop(0.78, 'rgba(40,16,8,0)'); gr.addColorStop(1, 'rgba(40,16,8,0.55)');
      g.fillStyle = gr; g.fillRect(x, y, 64, 64);
      g.fillStyle = 'rgba(40,18,10,0.45)'; g.fillRect(x, y, 64, 4);
    }
  }, [1.3, 1.7]);

  T.gravel = canvasTex(256, 256, (g) => {
    paintField(g, 256, f256, 0.8, 0.96, 0.2, 6);
    const r = mulberry32(61);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,250,240,0.35)' : 'rgba(70,60,48,0.3)'; g.fillRect(r() * 256, r() * 256, 1.5, 1.5); }
  }, [1.6, 1.6]);

  T.grass = canvasTex(256, 256, (g) => { paintField(g, 256, f256, 0.68, 1.0, 0.16, 7); }, [5, 5]);

  T.hedge = canvasTex(256, 256, (g) => {
    paintField(g, 256, f256, 0.5, 0.95, 0.3, 9);
    const r = mulberry32(71);
    for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.6 ? 'rgba(210,235,150,0.3)' : 'rgba(10,30,10,0.4)'; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 2.2, 0, TAU); g.fill(); }
  }, [1.3, 1.3]);

  // Shutter louvres.
  T.louvre = canvasTex(32, 64, (g) => {
    for (let i = 0; i < 4; i++) {
      const gr = g.createLinearGradient(0, i * 16, 0, i * 16 + 16);
      gr.addColorStop(0, '#f4f4f4'); gr.addColorStop(0.7, '#b9b9b9'); gr.addColorStop(0.72, '#3a3a3a'); gr.addColorStop(1, '#6a6a6a');
      g.fillStyle = gr; g.fillRect(0, i * 16, 32, 16);
    }
  }, [0.5, 0.36]);

  // Window: white glazing bars over dark glass that carries a little reflected sky.
  T.window = canvasTex(128, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 128, 256);
    gr.addColorStop(0, '#6f8792'); gr.addColorStop(0.45, '#2c3d47'); gr.addColorStop(1, '#141d23');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(0, 150); g.lineTo(128, 60); g.lineTo(128, 96); g.lineTo(0, 190); g.fill();
    g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 128, 7); g.fillRect(0, 249, 128, 7); g.fillRect(0, 0, 7, 256); g.fillRect(121, 0, 7, 256);
    g.fillRect(61, 0, 6, 256); for (let i = 1; i < 4; i++) g.fillRect(0, i * 64 - 2, 128, 5);
  });

  // Panelled door leaf, for the closed doors of the hall.
  T.door = canvasTex(128, 256, (g) => {
    g.fillStyle = '#7d8f86'; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = '#cdb46a'; g.lineWidth = 2;
    for (const [x, y, w, h] of [[10, 12, 46, 70], [72, 12, 46, 70], [10, 96, 46, 96], [72, 96, 46, 96], [10, 206, 46, 38], [72, 206, 46, 38]]) {
      g.fillStyle = '#6f8279'; g.fillRect(x, y, w, h); g.strokeRect(x + 3, y + 3, w - 6, h - 6);
    }
    g.fillStyle = '#56665e'; g.fillRect(62, 0, 4, 256);
  });

  // Falling water: bright streaks on black, used as an alpha map and scrolled by the render loop.
  T.jet = canvasTex(64, 256, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 64, 256); const r = mulberry32(83);
    for (let i = 0; i < 150; i++) {
      const x = r() * 64, y = r() * 256, h = 30 + r() * 90, a = 0.25 + r() * 0.55;
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x, y, 1.5 + r() * 2.5, h); g.fillRect(x, y - 256, 1.5 + r() * 2.5, h);
    }
  }, [1, 1], false);

  // Cloud noise for the sky shader (raw values, not colour).
  const cf = noiseField(256, 4, 5, 97);
  T.cloud = canvasTex(256, 256, (g) => { paintField(g, 256, cf, 0, 1, 0, 1); }, [1, 1], false);
  T.cloud.anisotropy = 1;

  // Water ripples: a tileable sum of short sine waves, stored as a normal map for the lake shader.
  {
    const S = 256, r = mulberry32(101), waves = [];
    while (waves.length < 72) {
      const fx = Math.round((r() - 0.5) * 44), fy = Math.round((r() - 0.5) * 44), f = Math.hypot(fx, fy);
      if (f < 4 || f > 21) continue;
      waves.push([fx, fy, r() * TAU, 1 / Math.pow(f, 0.9)]);
    }
    const hgt = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let h = 0; for (const w of waves) h += w[3] * Math.sin(TAU * (w[0] * x + w[1] * y) / S + w[2]);
      hgt[y * S + x] = h;
    }
    const gx = new Float32Array(S * S), gy = new Float32Array(S * S); let sum = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      gx[i] = hgt[y * S + ((x + 1) % S)] - hgt[y * S + ((x + S - 1) % S)]; gy[i] = hgt[((y + 1) % S) * S + x] - hgt[((y + S - 1) % S) * S + x];
      sum += gx[i] * gx[i] + gy[i] * gy[i];
    }
    const k = 0.3 / Math.sqrt(sum / (S * S)), data = new Uint8Array(S * S * 4);       // scale to a gentle, lake-sized chop
    for (let i = 0; i < S * S; i++) {
      let nx = -gx[i] * k, ny = -gy[i] * k, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      data[i * 4] = (nx * 0.5 + 0.5) * 255; data[i * 4 + 1] = (ny * 0.5 + 0.5) * 255; data[i * 4 + 2] = (nz * 0.5 + 0.5) * 255; data[i * 4 + 3] = 255;
    }
    T.ripples = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
    T.ripples.wrapS = T.ripples.wrapT = THREE.RepeatWrapping; T.ripples.magFilter = THREE.LinearFilter; T.ripples.minFilter = THREE.LinearMipmapLinearFilter;
    T.ripples.generateMipmaps = true; T.ripples.needsUpdate = true;
  }
}

// ===========================================================================
// Materials
// ===========================================================================
const M = {};
function std(o) { return new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.92, metalness: 0 }, o)); }

function buildMaterials() {
  const IN = 0.3;                                                     // ambient share that reaches under a roof
  M.stucco = std({ map: T.plaster, color: 0xf3dba6 });                 // sunlit Lombard yellow
  M.rustic = std({ map: T.rustic, color: 0xe2cfa6 });
  M.stone = std({ map: T.stone, color: 0xdcd3c0 });
  M.wallstone = std({ map: T.rustic, color: 0xc9bca4 });               // retaining walls, quay
  M.paving = std({ map: T.paving, color: 0xc9bea9 });
  M.gravel = std({ map: T.gravel, color: 0xd2c5a9 });
  M.roof = std({ map: T.roof, roughness: 0.85 });
  M.glass = std({ map: T.window, roughness: 0.12, metalness: 0.55, envMapIntensity: 1.5 });
  M.shutter = std({ map: T.louvre, color: 0x3d6b58, roughness: 0.7 });
  M.grass = std({ map: T.grass, color: 0x86a850 });
  M.hedge = std({ map: T.hedge, color: 0x4a7a3c });
  M.soil = std({ color: 0x4a3a2c });
  M.terracotta = std({ color: 0xb8643e, roughness: 0.8 });
  M.wood = std({ color: 0x6b4630, roughness: 0.6 });
  M.mahogany = std({ color: 0x7a3320, roughness: 0.28 });
  M.cream = std({ color: 0xf0e8d6, roughness: 0.6 });
  M.iron = std({ color: 0x23262a, roughness: 0.5, metalness: 0.7 });
  M.bronze = std({ color: 0x5f6f58, roughness: 0.55, metalness: 0.5 });
  M.lead = std({ color: 0x8a9aa2, roughness: 0.5, metalness: 0.35 }); // tempietto dome
  M.pool = std({ color: 0x1f5a66, roughness: 0.05, metalness: 0.2, envMapIntensity: 1.6 });
  M.dark = std({ color: 0x4a463e, map: T.stone });                     // the back of the archway under the stair landing
  // Interior versions take less sky light, so rooms read as rooms.
  M.plasterIn = std({ map: T.plasterFine, color: 0xf5e6c6, envMapIntensity: IN });
  M.stoneIn = std({ map: T.plasterFine, color: 0xe9dcc2, envMapIntensity: IN });
  M.ceiling = std({ map: T.plasterFine, color: 0xf8f0de, envMapIntensity: IN });
  M.marble = std({ map: T.checker, roughness: 0.32, envMapIntensity: 0.42 });
  M.door = std({ map: T.door, roughness: 0.55, envMapIntensity: IN });
  M.gilt = std({ color: 0xc8a652, roughness: 0.35, metalness: 0.8, envMapIntensity: 0.9 });
  M.glow = new THREE.MeshBasicMaterial({ color: 0xffe9bf });           // chandelier candles
  M.jet = new THREE.MeshBasicMaterial({ color: 0xf4fbff, alphaMap: T.jet, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
}
