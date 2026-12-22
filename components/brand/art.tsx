import Image from "next/image";
import { cn } from "@/utils/cn";

/** Ilustraciones estilo garage antiguo: trazo grueso y tintas planas, como un letrero esmaltado. */
const K = "#1b1713", Y = "#ffc503", R = "#c8321f", T = "#1f6f78", C = "#fff6df", G = "#c9c4b6", S = "#bfe0e2";

const ICONS = {
  carroceria: <>
    <path d="M4 32c0-6 3-8 9-9l5-9c1-2 3-3 5-3h9c3 0 5 1 7 4l5 8c4 1 6 3 6 8v3H4z" fill={R} />
    <path d="M17 23l4-7c1-1 2-2 3-2h3v9zM31 14h2c2 0 3 1 4 2l4 7H31z" fill={S} />
    <path d="M5 30h44" /><circle cx="15" cy="35" r="6" fill={K} /><circle cx="39" cy="35" r="6" fill={K} /><circle cx="15" cy="35" r="2.5" fill={C} stroke="none" /><circle cx="39" cy="35" r="2.5" fill={C} stroke="none" />
  </>,
  luces: <>
    <path d="M23 9c-10 0-17 6-17 15s7 15 17 15c3-4 4-9 4-15s-1-11-4-15z" fill={G} />
    <ellipse cx="23" cy="24" rx="7" ry="15" fill={Y} /><path d="M21 17c-2 4-2 9 0 13" stroke={C} />
    <path d="M36 24h12M35 14l10-5M35 34l10 5" stroke={R} strokeWidth="4" />
  </>,
  enfriamiento: <>
    <path d="M20 5h14v7H20z" fill={R} /><rect x="6" y="11" width="42" height="30" rx="4" fill={T} /><rect x="12" y="17" width="30" height="18" fill={C} />
    <path d="M18 17v18M24 17v18M30 17v18M36 17v18" /><path d="M12 41v4M42 41v4" />
  </>,
  frenos: <>
    <circle cx="25" cy="25" r="19" fill={G} /><circle cx="25" cy="25" r="8" fill={C} /><circle cx="25" cy="25" r="2" fill={K} />
    <path d="M25 11v1M13 18l1 1M13 32l1-1M25 39v-1" strokeWidth="4" /><path d="M36 9c9 7 11 22 1 32l-6-6c6-6 5-14-1-20z" fill={R} />
  </>,
  suspension: <>
    <path d="M27 3v10M27 37v10" strokeWidth="5" /><rect x="16" y="9" width="22" height="6" rx="2" fill={T} /><rect x="16" y="36" width="22" height="6" rx="2" fill={T} />
    <path d="M17 19l20-3M17 25l20-4M17 31l20-4M17 36l20-3" stroke={K} strokeWidth="7" /><path d="M17 19l20-3M17 25l20-4M17 31l20-4M17 36l20-3" stroke={Y} strokeWidth="3" />
  </>,
  direccion: <>
    <circle cx="27" cy="25" r="20" fill={R} /><circle cx="27" cy="25" r="14" fill={C} />
    <path d="M13 23h28v5l-9 2-2 8h-6l-2-8-9-2z" fill={G} /><circle cx="27" cy="26" r="5" fill={Y} />
  </>,
  motor: <>
    <path d="M18 6h16v6H18zM24 12h5v5h-5z" fill={R} /><path d="M12 17h26l4 6h5v15h-6l-4 4H18l-6-6z" fill={T} /><path d="M12 22H5v12h7z" fill={G} />
    <path d="M28 21l-7 9h6l-2 8 8-10h-6z" fill={Y} strokeWidth="2" />
  </>,
  filtros: <>
    <path d="M10 18h22l7 7v17H10z" fill={R} /><path d="M32 18l12-7 3 4-9 10z" fill={G} /><path d="M15 18v-5h12v5" /><rect x="14" y="25" width="17" height="11" rx="2" fill={C} />
    <path d="M22.5 27c2 3 3 4 3 5.5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5.5z" fill={K} stroke="none" /><path d="M47 22c2 3 3 4 3 5.5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5.5z" fill={Y} strokeWidth="2" />
  </>,
  taller: <>
    <path d="M9 41L31 19c-2-6 2-13 9-14l-4 7 5 5 7-4c0 7-7 12-14 10L14 46c-4 1-7-2-5-5z" fill={G} />
    <path d="M7 8l6-3 5 6-1 4 25 24c2 3-2 7-5 5L13 19l-4 1z" fill={R} /><path d="M33 34l5 5" stroke={C} />
  </>,
  limpieza: <>
    <path d="M10 24h30l-3 20H13z" fill={T} /><path d="M12 24C12 6 38 6 38 24" /><path d="M7 25c0-5 5-7 8-4 2-5 9-5 11 0 3-4 9-2 9 2 4-1 7 1 7 4 0 3-3 4-5 4H12c-3 0-5-2-5-6z" fill={C} />
    <circle cx="45" cy="11" r="4" fill={S} /><circle cx="8" cy="11" r="3" fill={S} /><path d="M18 36h14" stroke={C} />
  </>,
  grua: <>
    <path d="M22 32L42 7l4 3-16 22z" fill={Y} /><path d="M45 10v11c0 4-6 4-6 0" />
    <path d="M4 38V26l4-9h13v14h27v7z" fill={R} /><path d="M10 25l2-4h5v4z" fill={S} /><circle cx="14" cy="39" r="6" fill={K} /><circle cx="39" cy="39" r="6" fill={K} /><circle cx="14" cy="39" r="2.5" fill={C} stroke="none" /><circle cx="39" cy="39" r="2.5" fill={C} stroke="none" />
  </>,
  garage: <>
    <path d="M4 21L27 6l23 15v23H4z" fill={R} /><rect x="11" y="23" width="32" height="21" fill={C} /><path d="M11 28h32M11 33h32" /><path d="M15 44c0-6 3-8 12-8s12 2 12 8z" fill={Y} /><path d="M20 41h1M33 41h1" strokeWidth="4" />
  </>,
  etiqueta: <>
    <path d="M5 8h20l24 21-17 17L6 27z" fill={Y} /><circle cx="14" cy="16" r="3" fill={C} /><path d="M24 23l11 10M29 21l-3 14M34 24l-3 13" stroke={R} />
  </>,
  bandera: <>
    <path d="M10 5v42" strokeWidth="4" /><path d="M10 8c12-5 20 6 36 0v23c-16 6-24-5-36 0z" fill={C} />
    <path d="M10 8c5-2 9-1 12 0v11c-3-1-7-2-12 0zM34 10c4 1 8 0 12-2v11c-4 2-8 2-12 1zM22 19c4 1 8 3 12 2v11c-4 1-8-1-12-3z" fill={K} strokeWidth="1" />
  </>,
  trofeo: <>
    <path d="M14 7h26v12c0 9-5 14-13 14S14 28 14 19z" fill={Y} /><path d="M14 11H6c0 9 3 13 9 13M40 11h8c0 9-3 13-9 13" /><path d="M27 33v6" strokeWidth="5" /><path d="M16 39h22v6H16z" fill={R} /><path d="M20 12v8" stroke={C} />
  </>,
};

export type IconName = keyof typeof ICONS;

export const Icon = ({ name, className }: { name: IconName; className?: string }) => (
  <svg viewBox="0 0 54 50" aria-hidden className={className} fill="none" stroke={K} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
);

/** Mezcla un color hex con blanco (amount > 0) o negro (amount < 0). */
function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const n = parseInt(hex.slice(1), 16);
  return `#${[16, 8, 0].map((s) => {
    const c = (n >> s) & 255;
    return Math.round(c + (target - c) * Math.abs(amount)).toString(16).padStart(2, "0");
  }).join("")}`;
}

const wheel = (x: number) => (
  <g key={x}>
    <circle cx={x} cy="58" r="13" fill={K} stroke="none" /><circle cx={x} cy="58" r="8.5" fill={C} stroke="none" />
    <circle cx={x} cy="58" r="5" fill={G} strokeWidth="2" /><circle cx={x} cy="58" r="1.5" fill={K} stroke="none" />
  </g>
);

/** El auto de la persona como un clásico, pintado de su color. */
export const CarArt = ({ color, label, className }: { color: string; label?: string; className?: string }) => (
  <svg viewBox="0 0 150 76" className={className} fill="none" stroke={K} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
    {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
    <ellipse cx="75" cy="71" rx="66" ry="4" fill={K} opacity=".15" stroke="none" />
    <path d="M7 55c-3-13 1-20 13-22l22-3c9-15 19-22 37-22 19 0 28 8 37 23 17 2 26 7 27 18v6z" fill={color} />
    <path d="M9 46h133l1 9H7z" fill={shade(color, -0.25)} stroke="none" />
    <path d="M24 35c8-2 14-3 20-3M118 34c8 1 14 3 18 6" stroke={shade(color, 0.55)} strokeWidth="3" />
    <path d="M50 30c7-10 14-15 25-15v15zM81 15c12 0 19 5 26 16l-26-1z" fill={S} />
    <path d="M59 26l6-6M89 26l5-7" stroke="#fff" strokeWidth="3" />
    <path d="M10 44h130" stroke={C} strokeWidth="3" /><path d="M78 32v23M84 38h6" strokeWidth="2.5" />
    <path d="M7 55c-3-13 1-20 13-22l22-3c9-15 19-22 37-22 19 0 28 8 37 23 17 2 26 7 27 18v6z" />
    <ellipse cx="136" cy="42" rx="5" ry="6" fill={Y} /><path d="M8 38h6v7H7z" fill={R} strokeWidth="2.5" />
    <rect x="1" y="51" width="19" height="7" rx="3.5" fill={G} strokeWidth="2.5" /><rect x="130" y="51" width="19" height="7" rx="3.5" fill={G} strokeWidth="2.5" />
    {[36, 114].map(wheel)}
  </svg>
);

/** El autito del logo, con pestañeo opcional. */
export const Mascot = ({ blink, className }: { blink?: boolean; className?: string }) => (
  <div aria-hidden className={cn("relative aspect-[424/326]", className)}>
    <Image src="/brand/isotipo.svg" alt="" fill unoptimized />
    {blink && (
      <svg viewBox="46 -22 424 326" className="absolute inset-0 size-full animate-blink">
        <g transform="rotate(-4 240 150)">{[134, 346].map((x) => <g key={x}><circle cx={x} cy="164" r="36" fill={Y} /><path d={`M${x - 26} 168q26 16 52 0`} stroke={K} strokeWidth="8" strokeLinecap="round" fill="none" /></g>)}</g>
      </svg>
    )}
  </div>
);
