// Imagen que se ve al compartir el link (WhatsApp, Instagram). Uso: npm run brand
import sharp from "sharp";

const W = 1200, H = 630, cx = W / 2, cy = H / 2;
const rays = Array.from({ length: 24 }, (_, i) => {
  const p = (d) => { const a = (d * Math.PI) / 180; return `${cx + 900 * Math.cos(a)},${cy + 900 * Math.sin(a)}`; };
  return `<path d="M${cx},${cy}L${p(i * 15)}L${p(i * 15 + 7.5)}z" fill="#ffd23c"/>`;
}).join("");
const checkers = Array.from({ length: 80 }, (_, i) => `<rect x="${i * 15}" y="${H - (i % 2 ? 15 : 30)}" width="15" height="15" fill="#1b1713"/>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#ffc503"/>${rays}<rect y="${H - 30}" width="100%" height="30" fill="#fffcf3"/>${checkers}</svg>`;
const logo = await sharp("public/brand/logo.webp").resize({ height: 520 }).png().toBuffer();
const { width } = await sharp(logo).metadata();
await sharp(Buffer.from(svg)).composite([{ input: logo, left: Math.round((W - width) / 2), top: 40 }]).png({ palette: true }).toFile("app/opengraph-image.png");
