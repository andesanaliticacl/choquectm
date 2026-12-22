// Genera los SVG de marca. Uso: npm run brand
import { writeFileSync } from "node:fs";

// Isotipo: el auto del logo original, sin el cartel.
const K = "#111111", Y = "#FFC503", D = "#F0A000";
const eye = (cx, px) => `<circle cx="${cx}" cy="164" r="43" fill="#C9CDD6" stroke="${K}" stroke-width="9"/><circle cx="${cx}" cy="164" r="34" fill="#fff"/><circle cx="${px}" cy="160" r="22" fill="${K}"/><circle cx="${px + 7}" cy="150" r="8" fill="#fff"/><circle cx="${px - 9}" cy="169" r="4" fill="#fff"/>`;
const tire = (x) => `<rect x="${x}" y="214" width="66" height="70" rx="22" fill="#2B2D33" stroke="${K}" stroke-width="9"/><path d="M${x + 20} 246v26M${x + 33} 246v30M${x + 46} 246v26" stroke="#5A5E68" stroke-width="5" stroke-linecap="round"/>`;
const art = `<g transform="rotate(-4 240 150)" stroke-linejoin="round" stroke-linecap="round">
<g fill="${Y}" stroke="${K}" stroke-width="9"><path d="M382 66l14-34 16 8-18 34z"/><path d="M404 88l34-30 11 13-36 27z"/><path d="M416 112l40-10 4 16-41 9z"/>
<ellipse cx="82" cy="124" rx="24" ry="18"/><ellipse cx="398" cy="124" rx="24" ry="18"/></g>
${tire(92)}${tire(322)}
<path d="M116 150C122 66 168 24 240 24s118 42 124 126z" fill="${Y}" stroke="${K}" stroke-width="9"/>
<path d="M140 128C150 84 182 62 240 62s90 22 100 66z" fill="#D9F0FB" stroke="${K}" stroke-width="9"/>
<path d="M186 82l-20 32M208 78l-24 38" stroke="#fff" stroke-width="9"/>
<path d="M88 196c0-56 60-86 152-86s152 30 152 86v18H88z" fill="${Y}" stroke="${K}" stroke-width="9"/>
<path d="M186 122q54-9 108 0" stroke="#FFE38A" stroke-width="7" fill="none"/><path d="M96 200h288v10H96z" fill="${D}"/>
<rect x="72" y="204" width="336" height="36" rx="18" fill="#C9CDD6" stroke="${K}" stroke-width="9"/><path d="M90 216h70M320 216h64" stroke="#fff" stroke-width="6"/>
<path d="M176 192h128l-12 46H188z" fill="#E4E7EC" stroke="${K}" stroke-width="9"/><path d="M194 206h92l-6 20h-80z" fill="#3C4453" stroke="${K}" stroke-width="5"/><path d="M198 216h84" stroke="#8E99A6" stroke-width="4"/>
${eye(134, 146)}${eye(346, 334)}
<path d="M206 156q34 30 68 0" stroke="${K}" stroke-width="10" fill="none"/>
<path d="M142 72C166 34 200 24 240 24s74 10 98 48" stroke="${K}" stroke-width="15" fill="none"/>
<circle cx="240" cy="28" r="32" fill="#C9CDD6" stroke="${K}" stroke-width="9"/><circle cx="240" cy="28" r="21" fill="#fff"/><circle cx="240" cy="28" r="9" fill="${K}"/>
<path d="M322 222c-14 44 14 66 48 62 40-4 58-30 52-58" stroke="${K}" stroke-width="15" fill="none"/><path d="M322 222c-14 44 14 66 48 62 40-4 58-30 52-58" stroke="#4A4E58" stroke-width="4" fill="none"/>
<circle cx="420" cy="226" r="23" fill="#C9CDD6" stroke="${K}" stroke-width="9"/><circle cx="420" cy="226" r="9" fill="#fff"/></g>`;
const wrap = (box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="Mascota ChoqueCTM">${art}</svg>\n`;
writeFileSync("public/brand/isotipo.svg", wrap("46 -22 424 326"));
writeFileSync("app/icon.svg", wrap("44 -62 408 408"));
console.log("Marca generada en public/brand y app/icon.svg");
