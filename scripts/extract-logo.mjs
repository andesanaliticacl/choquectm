// Quita el fondo del logo original y lo recorta. Uso: node scripts/extract-logo.mjs
import sharp from "sharp";

const src = sharp("public/brand/logo-original.png").ensureAlpha();
const { data, info: { width: w, height: h } } = await src.raw().toBuffer({ resolveWithObject: true });
const lum = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
const seen = new Uint8Array(w * h);
const queue = [];
const push = (x, y) => { const i = y * w + x; if (x >= 0 && y >= 0 && x < w && y < h && !seen[i] && lum(i) > 60) { seen[i] = 1; queue.push(i); } };
// Solo avanza por tonos neutros: se detiene en el contorno negro y en los amarillos.
const neutral = (i) => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) - lum(i) < 24;
for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
while (queue.length) {
  const i = queue.pop();
  if (!neutral(i)) continue;
  const l = lum(i);
  // Borde suavizado: gris → negro con transparencia
  data[i * 4 + 3] = l > 225 ? 0 : Math.round(255 * (1 - l / 245));
  if (l <= 225) { data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = 17; continue; }
  const x = i % w, y = (i / w) | 0;
  push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
}
await sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 }).webp({ quality: 92, alphaQuality: 100 }).toFile("public/brand/logo.webp");
const at = (x, y) => "#" + [0, 1, 2].map((c) => data[(y * w + x) * 4 + c].toString(16).padStart(2, "0")).join("");
console.log(w, h, { cartel: at(130, 340), techo: at(130, 70), capo: at(240, 130), vidrio: at(250, 90), sombra: at(100, 140) });
