/**
 * Clothing recolour for character GLBs (browser, no dependencies).
 *
 * Two rules, both work on the material's baseColor texture only.
 * Never touch normal / metallicRoughness / ORM maps: recolouring a normal map
 * destroys the shading of the whole model.
 *
 *   rule A  recolorSaturated  - clothing that already has colour (navy suit,
 *                               camo, blue uniform). Shifts the hue inside a
 *                               hue window, keeps brightness.
 *   rule B  recolorDarks      - near-black clothing (waistcoat, trousers,
 *                               black uniform). Tints it toward a hue and can
 *                               raise saturation, so black and navy stay
 *                               visibly different.
 *   rule C  recolorNeutrals   - the woman suit rule: low-saturation
 *                               mid-luminance pixels are the garment; shift
 *                               their hue, leave skin/hair (saturated, or
 *                               very bright/dark) alone.
 *
 * Usage:
 *   const canvas = await recolorClothing(glbArrayBuffer, 'materials[0]', '#1f3a5f', {rule:'darks'});
 *   // canvas -> replace the texture image in your GLB pipeline
 *
 * Or on an <img>/ImageBitmap you already have:
 *   const out = recolorImage(img, '#1f3a5f', {rule:'darks'});
 *
 * Verified against Tripo (woman suit), three.ws guard uniform and waiter
 * waistcoat models.
 */

/* ---------------- colour helpers ---------------- */

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d > 1e-6) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: mx > 0 ? d / mx : 0, v: mx };
}

function hsvToRgb(h, s, v) {
  h = ((h % 360) + 360) % 360;
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}

/* ---------------- rule implementations ----------------
 * Each takes an ImageData-like {data, width, height} and returns
 * {imageData, changedPixels}. data is RGBA, mutated in place on a copy.
 */

const RULES = {
  /** rule A: shift hue inside a hue window (coloured clothing only). */
  saturated: {
    defaults: { hueLo: 200, hueHi: 280, satFloor: 0.12, minV: 0.08 },
    apply(px, target, o) {
      const t = rgbToHsv(...Object.values(hexToRgb(target))); // for reference only
      const th = hueOfHex(target);
      let changed = 0;
      for (let i = 0; i < px.length; i += 4) {
        const { h, s, v } = rgbToHsv(px[i], px[i + 1], px[i + 2]);
        if (h >= o.hueLo && h <= o.hueHi && s > o.satFloor && v > o.minV) {
          const c = hsvToRgb(th, s, v);
          px[i] = c.r; px[i + 1] = c.g; px[i + 2] = c.b; changed++;
        }
      }
      return changed;
    },
  },

  /** rule B: tint near-black clothing, optionally raise saturation. */
  darks: {
    defaults: { vMax: 0.34, sMax: 0.45, satSet: 0.45, vGain: 1.15 },
    apply(px, target, o) {
      const th = hueOfHex(target);
      let changed = 0;
      for (let i = 0; i < px.length; i += 4) {
        const { s, v } = rgbToHsv(px[i], px[i + 1], px[i + 2]);
        if (v < o.vMax && s < o.sMax) {
          const c = hsvToRgb(th, o.satSet, Math.min(1, v * o.vGain));
          px[i] = c.r; px[i + 1] = c.g; px[i + 2] = c.b; changed++;
        }
      }
      return changed;
    },
  },

  /** rule C: neutral mid-luminance garment (suit), keeps skin and hair. */
  neutrals: {
    defaults: { satMax: 0.22, vLo: 0.18, vHi: 0.88, satSet: 0.62 },
    apply(px, target, o) {
      const th = hueOfHex(target);
      let changed = 0;
      for (let i = 0; i < px.length; i += 4) {
        const { s, v } = rgbToHsv(px[i], px[i + 1], px[i + 2]);
        if (s < o.satMax && v > o.vLo && v < o.vHi) {
          const c = hsvToRgb(th, Math.max(o.satSet, s), v);
          px[i] = c.r; px[i + 1] = c.g; px[i + 2] = c.b; changed++;
        }
      }
      return changed;
    },
  },
};

function hueOfHex(hex) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsv(r, g, b).h;
}

/* ---------------- public entry points ---------------- */

/** Build a real ImageData when the environment has one (browsers); plain
 *  {width,height,data} in node, where ImageData is not defined. */
function makeImageData(data, width, height) {
  if (typeof ImageData === 'function') {
    try { return new ImageData(data, width, height); } catch (_) { /* fall through */ }
  }
  return { width, height, data };
}

/** Recolour an ImageData (or any {width,height,data}). Returns
 *  {imageData, changedPixels}; imageData is a real ImageData in browsers,
 *  so it can go straight back into ctx.putImageData(). */
function recolorPixels(imageData, hex, opts = {}) {
  const rule = RULES[opts.rule || 'neutrals'];
  if (!rule) throw new Error('unknown rule: ' + opts.rule);
  const o = { ...rule.defaults, ...opts };
  const width = imageData.width, height = imageData.height;
  const data = new Uint8ClampedArray(imageData.data);
  const changedPixels = rule.apply(data, hex, o);
  return { imageData: makeImageData(data, width, height), changedPixels };
}

/** Recolour an <img>, ImageBitmap or canvas. Returns a canvas. */
function recolorImage(source, hex, opts = {}) {
  const w = source.width || source.naturalWidth;
  const h = source.height || source.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const { imageData, changedPixels } = recolorPixels(img, hex, opts);
  ctx.putImageData(imageData, 0, 0);
  canvas.dataset.changedPixels = String(changedPixels);
  return canvas;
}

/**
 * Backwards-compatible wrapper used earlier for the woman suit model
 * (rule C defaults). Kept so existing call sites keep working.
 */
function recolorClothingTexture(image, hex, opts = {}) {
  return recolorImage(image, hex, { rule: 'neutrals', ...opts });
}

/* ---------------- GLB helper ----------------
 * Finds the baseColor image of one material inside a GLB ArrayBuffer and
 * returns it as a Blob URL you can hand to an <img> before recolouring.
 */
async function baseColorImageOf(glbArrayBuffer, materialIndex = 0) {
  const dv = new DataView(glbArrayBuffer);
  let off = 12, json = null, bin = null;
  while (off < dv.byteLength) {
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
    const body = glbArrayBuffer.slice(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(body));
    else if (type === 0x004e4942) bin = body;
    off += 8 + len;
  }
  if (!json || !bin) throw new Error('not a GLB');
  const mat = json.materials[materialIndex];
  const pbr = mat.pbrMetallicRoughness || {};
  if (!pbr.baseColorTexture) throw new Error('material has no baseColorTexture');
  const tex = json.textures[pbr.baseColorTexture.index];
  const srcIdx = tex.source !== undefined
    ? tex.source
    : (tex.extensions?.EXT_texture_webp?.source);
  const img = json.images[srcIdx];
  const bv = json.bufferViews[img.bufferView];
  const start = bv.byteOffset || 0;
  const blob = new Blob([bin.slice(start, start + bv.byteLength)],
                        { type: img.mimeType || 'image/png' });
  return { url: URL.createObjectURL(blob), imageIndex: srcIdx, gltf: json };
}

/* Suggested palettes, taken from the delivered set. */
const PALETTES = {
  security: ['#1f3350', '#1a1c1f'],                       // navy, black
  buffet:   ['#1f5c3a', '#6b1f2e'],                       // green, maroon
  cleaner:  ['#2f6f9e'],                                  // light blue
  staff:    ['#1f3a5f', '#4a2a63', '#5b3a1e', '#1d5c55', '#7a2547', '#4a5420', '#3a3f45'],
  womanSuit:['#1f3a5f', '#33373b', '#6b1f2e', '#1f6b4a'],
};
