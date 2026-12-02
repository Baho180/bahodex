// Entfernt den weißen Hintergrund eines Produktbildes (Flood-Fill von den Rändern aus)
// und speichert ein WebP mit transparentem Hintergrund. Weiße Flächen innerhalb der Karte bleiben erhalten.
import sharp from "sharp";

export async function cutout(input, output, { threshold = 232, maxSize = 700 } = {}) {
  const img = sharp(input).resize({ width: maxSize, height: maxSize, fit: "inside", withoutEnlargement: true }).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const isBg = (i) => data[i] >= threshold && data[i + 1] >= threshold && data[i + 2] >= threshold;
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
  for (let y = 0; y < h; y++) { stack.push(y * w, y * w + w - 1); }
  while (stack.length) {
    const p = stack.pop();
    if (seen[p]) continue;
    seen[p] = 1;
    if (!isBg(p * 4)) continue;
    data[p * 4 + 3] = 0;
    const x = p % w, y = (p / w) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }
  // weiche Kante: halbtransparente Randpixel neben entfernten Flächen
  for (let p = 0; p < w * h; p++) {
    if (data[p * 4 + 3] === 0) continue;
    const x = p % w, y = (p / w) | 0;
    const n = [x > 0 && p - 1, x < w - 1 && p + 1, y > 0 && p - w, y < h - 1 && p + w].filter((v) => v !== false);
    if (n.some((q) => data[q * 4 + 3] === 0) && data[p * 4] > 200 && data[p * 4 + 1] > 200 && data[p * 4 + 2] > 200) data[p * 4 + 3] = 110;
  }
  // transparente Ränder abschneiden
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 0 }).webp({ quality: 82, alphaQuality: 90 }).toFile(output);
}
