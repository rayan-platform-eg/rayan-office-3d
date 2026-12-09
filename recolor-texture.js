/**
 * Recolour only the clothing of a character basecolor texture.
 * Rule that worked: neutral (low saturation) pixels with mid brightness are the
 * suit; shift their hue to the target colour, keep their original brightness.
 * Skin, hair and the face stay untouched because they are saturated/warm.
 *
 * @param {HTMLImageElement|HTMLCanvasElement} image  basecolor texture
 * @param {string} hex  target clothing colour, e.g. "#1f3a5f"
 * @param {object} [opts] { saturation = 0.62, loV = 0.18, hiV = 0.88, loS = 0.22 }
 * @returns {HTMLCanvasElement} recoloured texture (draw into your own canvas / upload as texture)
 */
function recolorClothingTexture(image, hex, opts = {}) {
  const { saturation = 0.62, loV = 0.18, hiV = 0.88, loS = 0.22 } = opts;
  const w = image.width, h = image.height;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error('hex must look like #1f3a5f');
  const n = parseInt(m[1], 16);
  const tr = ((n >> 16) & 255) / 255, tg = ((n >> 8) & 255) / 255, tb = (n & 255) / 255;
  const mx = Math.max(tr, tg, tb), mn = Math.min(tr, tg, tb), dd = mx - mn;
  let hue = 0;
  if (dd > 0) {
    if (mx === tr) hue = ((tg - tb) / dd) % 6;
    else if (mx === tg) hue = (tb - tr) / dd + 2;
    else hue = (tr - tg) / dd + 4;
    hue = (hue * 60 + 360) % 360;
  }

  let changed = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const v = Math.max(r, g, b), mi = Math.min(r, g, b);
    const s = v > 0 ? (v - mi) / v : 0;
    if (s >= loS || v <= loV || v >= hiV) continue;   // keep skin, hair, highlights, shadows
    // rebuild the pixel at the target hue with the original brightness
    const c = v * saturation;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m2 = v - c;
    let rr, gg, bb;
    const hp = hue / 60;
    if (hp < 1)      { rr = c; gg = x; bb = 0; }
    else if (hp < 2) { rr = x; gg = c; bb = 0; }
    else if (hp < 3) { rr = 0; gg = c; bb = x; }
    else if (hp < 4) { rr = 0; gg = x; bb = c; }
    else if (hp < 5) { rr = x; gg = 0; bb = c; }
    else             { rr = c; gg = 0; bb = x; }
    d[i]     = Math.round((rr + m2) * 255);
    d[i + 1] = Math.round((gg + m2) * 255);
    d[i + 2] = Math.round((bb + m2) * 255);
    changed++;
  }
  ctx.putImageData(img, 0, 0);
  canvas.dataset.changedPixels = String(changed);
  canvas.dataset.totalPixels = String(w * h);
  return canvas;
}
if (typeof module !== 'undefined') module.exports = { recolorClothingTexture };
