import type { ReactNode } from "react";

const T = "#2c2a2a", G = "#8b9199", C = "#cfd4d9", L = "#eef0f2", A = "#ffc712", N = "#4a4d52";
const s = { stroke: T, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const lineas = (n: number, f: (i: number) => string) => <path d={Array.from({ length: n }, (_, i) => f(i)).join("")} fill="none" {...s} strokeWidth={1.8} />;

const DIBUJOS: Record<string, ReactNode> = {
  aceite: <g {...s}><path d="M58 38h34l10 14v52q0 6-6 6H56q-6 0-6-6V48q0-10 8-10z" fill={A} /><path d="M64 26h18v12H64z" fill={T} /><path d="M92 38l14 10v26l-6 4" fill="none" strokeWidth={6} stroke={A} /><path d="M92 38l14 10v26l-6 4" fill="none" /><path d="M58 62h32v30H58z" fill="#fff" /><path d="M74 67q8 10 8 14a8 8 0 0 1-16 0q0-4 8-14z" fill={N} /></g>,
  bujia: <g {...s} transform="rotate(28 80 62)"><path d="M72 10h16v12H72z" fill={C} /><path d="M69 22h22l3 34H66z" fill="#fff" /><path d="M68 32h24M67 42h26" /><path d="M60 56h40v16H60z" fill={G} /><path d="M68 72h24v28H68z" fill={C} />{lineas(4, (i) => `M68 ${78 + i * 6}l24-3`)}<path d="M80 100v8M70 100v14h12" fill="none" strokeWidth={4} /></g>,
  filtro: <g {...s}><path d="M44 34v56q0 14 36 14t36-14V34z" fill={A} /><ellipse cx="80" cy="34" rx="36" ry="13" fill={L} /><ellipse cx="80" cy="34" rx="13" ry="5" fill={T} />{lineas(8, (i) => `M${50 + i * 8.6} ${50 + (i > 0 && i < 7 ? 4 : 0)}v44`)}</g>,
  filtroAire: <g {...s}><path d="M26 44l84-14 26 20-84 18z" fill={L} /><path d="M26 44v26l26 24V68zM52 68l84-18v26L52 94z" fill={A} />{lineas(11, (i) => `M${35 + i * 7.6} ${42.5 - i * 1.3}l26 21`)}</g>,
  correa: <g fill="none"><path d="M46 36q-24 24 0 50 18 18 38 0t42-8q14-26-6-42-20-12-38 2t-36-2z" stroke={T} strokeWidth="14" strokeLinejoin="round" /><path d="M46 36q-24 24 0 50 18 18 38 0t42-8q14-26-6-42-20-12-38 2t-36-2z" stroke={G} strokeWidth="1.8" strokeDasharray="5 3" /></g>,
  pastilla: <g {...s}><path d="M28 50q52-34 104 0l-8 34q-44-20-88 0z" fill={G} /><path d="M38 54q42-24 84 0l-6 22q-36-14-72 0z" fill={T} /><path d="M80 43v25" stroke={C} /><path d="M44 74q36-14 72 0l-5 26q-31-12-62 0z" fill={N} /><path d="M80 69v26" stroke={C} /></g>,
  brazo: <g {...s}><path d="M30 88q-8-10 2-18l78-42q14-6 20 6t-6 18L88 66l24 18q8 8 0 16t-18 2L66 80 46 92q-10 4-16-4z" fill={G} /><circle cx="38" cy="80" r="9" fill={T} /><circle cx="38" cy="80" r="3.5" fill={L} /><circle cx="104" cy="92" r="8" fill={T} /><circle cx="104" cy="92" r="3" fill={L} /><circle cx="118" cy="40" r="9" fill={C} /><path d="M118 31V16" strokeWidth={7} /></g>,
  sensor: <g {...s} transform="rotate(-20 80 60)"><path d="M62 18h36v24H62z" fill={T} /><path d="M54 42h52v18H54z" fill={A} /><path d="M66 60h28v30H66z" fill={C} />{lineas(4, (i) => `M66 ${67 + i * 6}l28-3`)}<path d="M72 90h16v14H72z" fill={G} /><path d="M74 18V8M86 18V8" /></g>,
  termostato: <g {...s}><ellipse cx="80" cy="56" rx="48" ry="20" fill={C} /><ellipse cx="80" cy="53" rx="31" ry="12" fill={A} /><path d="M62 52l10-28h16l10 28" fill="none" strokeWidth={5} /><circle cx="80" cy="24" r="6" fill={G} /><path d="M66 74v16q14 8 28 0V74" fill={G} /></g>,
  electronico: <g {...s}><path d="M30 34h88q6 0 6 6v44q0 6-6 6H30q-6 0-6-6V40q0-6 6-6z" fill={C} />{lineas(7, (i) => `M${36 + i * 11} 42v26`)}<path d="M124 44h14v36h-14z" fill={T} /><path d="M34 74h48v10H34z" fill="#fff" /><circle cx="16" cy="46" r="0" /></g>,
  control: <g {...s}><path d="M34 26h44v68H34z" fill={T} transform="rotate(-10 56 60)" /><circle cx="52" cy="46" r="7" fill={A} /><circle cx="55" cy="65" r="7" fill={C} /><path d="M84 42h36q8 0 8 8v38q0 8-8 8H84q-8 0-8-8V50q0-8 8-8z" fill={N} /><path d="M86 54h32M86 64h32M86 74h20" stroke={C} /></g>,
  servofreno: <g {...s}><circle cx="62" cy="62" r="40" fill={T} /><circle cx="62" cy="62" r="29" fill={N} stroke={G} /><circle cx="62" cy="62" r="13" fill={G} /><path d="M74 54h46v16H74z" fill={C} /><path d="M88 26h34l-4 28H92z" fill="#fff" /><path d="M96 18h18v8H96z" fill={A} /><path d="M92 42h27" /></g>,
  junta: <g {...s}><path d="M20 44q0-10 10-10h100q10 0 10 10v36q0 10-10 10H30q-10 0-10-10z" fill={N} /><path d="M32 46h96v32H32z" fill="#fff" /><path d="M64 46v32M96 46v32" strokeWidth={7} stroke={N} />{[26, 80, 134].flatMap((x) => [40, 84].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" fill="#fff" />))}</g>,
  radiador: <g {...s}><path d="M24 30h112v64H24z" fill={L} />{lineas(17, (i) => `M${30 + i * 6.3} 30v64`)}<path d="M20 20h120v14H20zM20 90h120v14H20z" fill={T} /><path d="M46 10h14v10H46zM128 104h-14v8h14z" fill={G} /><path d="M92 13h16v7H92z" fill={A} /></g>,
  ventilador: <g {...s}><path d="M32 14h96v92H32z" fill={T} /><circle cx="80" cy="60" r="39" fill={L} />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M80 60q-6-18 4-35 14 4 12 16z" fill={G} transform={`rotate(${a} 80 60)`} />)}<circle cx="80" cy="60" r="11" fill={A} /></g>,
  optico: <g {...s}><path d="M18 66q18-38 74-42 34 0 50 20l-6 34q-14 18-50 18H40q-20-4-22-30z" fill={T} /><path d="M28 66q16-28 62-32 26 0 40 14l-5 24q-10 14-40 14H46q-16-4-18-20z" fill="#8fb4c9" /><circle cx="64" cy="66" r="15" fill={N} /><circle cx="64" cy="66" r="9" fill="#e8f4fb" /><circle cx="100" cy="60" r="12" fill={N} /><circle cx="100" cy="60" r="7" fill="#e8f4fb" /><path d="M46 84h44l28-8" fill="none" stroke={A} strokeWidth={5} /><path d="M34 60q16-20 54-25" fill="none" stroke="#fff" strokeWidth={3} /></g>,
  foco: <g {...s}><path d="M46 16h54q18 34 8 76-4 12-16 12H56q-18-40-10-88z" fill="#d8322a" /><path d="M46 46h66M48 74h63" /><path d="M48 46q-2 14 0 28h63q3-14 1-28z" fill={A} /><path d="M54 24h42" stroke="#fff" strokeWidth={3} /></g>,
  capo: <g {...s}><path d="M22 88q8-52 34-62 24-6 48 0 26 10 34 62-58 16-116 0z" fill={C} /><path d="M52 84q4-36 16-50M108 84q-4-36-16-50" fill="none" /><path d="M30 78q50 12 100 0" fill="none" stroke="#fff" strokeWidth={3} /></g>,
  parachoques: <g {...s}><path d="M12 46q68-26 136 0l-4 38q-10 14-24 14H40q-14 0-24-14z" fill={C} /><path d="M46 60h68l-6 24H52z" fill={T} /><path d="M50 68h60M52 76h56" stroke={G} /><circle cx="29" cy="72" r="8" fill="#fff" /><circle cx="131" cy="72" r="8" fill="#fff" /></g>,
  mascara: <g {...s}><path d="M18 36q62-16 124 0l-10 44q-52 16-104 0z" fill={T} />{lineas(1, () => "")}<path d="M28 48q52-10 104 0M31 60q49-8 98 0M34 72q46-6 92 0" fill="none" stroke={C} strokeWidth={4} /><circle cx="80" cy="58" r="13" fill={C} /></g>,
  tapabarro: <g {...s}><path d="M14 40q50-22 126-14l6 24-10 46h-20q-2-40-38-40T40 96H18z" fill={C} /><path d="M24 48q50-16 114-10" fill="none" stroke="#fff" strokeWidth={3} /></g>,
  bisagra: <g {...s}><path d="M22 82l20-16 44 6-6 22H28z" fill={G} /><path d="M72 76l44-52 24 6-8 16-14 2-34 40z" fill={C} /><circle cx="78" cy="80" r="10" fill={T} /><circle cx="42" cy="82" r="4" fill="#fff" /><circle cx="124" cy="34" r="4" fill="#fff" /></g>,
  deposito: <g {...s}><path d="M44 40h72l-6 58H50z" fill="#fff" /><path d="M46 62h68l-4 36H50z" fill={A} /><path d="M60 22h40v18H60z" fill={T} /><path d="M54 52h14M54 84h14" /><path d="M110 88h22" strokeWidth={8} stroke={G} /></g>,
  cruceta: <g {...s}><path d="M70 26h20v24h26v20H90v24H70V70H44V50h26z" fill={C} />{[[80, 22, 0], [80, 98, 0], [40, 60, 90], [120, 60, 90]].map(([x, y, r]) => <path key={`${x}${y}`} d={`M${x - 16} ${y - 9}h32v18h-32z`} fill={G} transform={`rotate(${r} ${x} ${y})`} />)}<circle cx="80" cy="60" r="7" fill={A} /></g>,
  terminal: <g {...s}><path d="M18 90L88 48l8 14-70 42z" fill={C} />{lineas(6, (i) => `M${26 + i * 7} ${85 - i * 4.2}l8 14`)}<circle cx="102" cy="48" r="19" fill={G} /><path d="M92 32l6-12h14l4 14z" fill={T} /><path d="M105 20V8" strokeWidth={7} stroke={G} /></g>,
  tuerca: <g {...s}><path d="M80 14l40 23v46l-40 23-40-23V37z" fill={C} /><circle cx="80" cy="60" r="21" fill="#fff" /><circle cx="80" cy="60" r="15" fill={G} /></g>,
};

/** El orden importa: "Sensor aceite" es un sensor y "Filtro de aceite" un filtro. */
const REGLAS: [RegExp, string][] = [
  [/sensor|valvula iac|válvula/i, "sensor"], [/filtro.*aire/i, "filtroAire"], [/filtro/i, "filtro"], [/empaquetadura/i, "junta"], [/correa/i, "correa"], [/buj[ií]a/i, "bujia"],
  [/pastilla/i, "pastilla"], [/bandeja/i, "brazo"], [/termostato/i, "termostato"], [/telecomando|control/i, "control"], [/computador|ecu/i, "electronico"], [/servofreno/i, "servofreno"],
  [/cruceta/i, "cruceta"], [/terminal/i, "terminal"], [/dep[oó]sito/i, "deposito"], [/aceite/i, "aceite"], [/electroventilador/i, "ventilador"], [/radiador|condensador/i, "radiador"],
  [/trasero (izq|der)|piloto/i, "foco"], [/[oó]ptico|foco/i, "optico"], [/bisagra|chapa/i, "bisagra"], [/cap[oó]|maleta/i, "capo"], [/parachoques|frontal/i, "parachoques"], [/m[aá]scara/i, "mascara"], [/tapabarro/i, "tapabarro"],
];

/** Dibujo del tipo de pieza. No es una foto del producto. */
export default function PartDrawing({ nombre, className = "" }: { nombre: string; className?: string }) {
  return <svg viewBox="0 0 160 120" className={className} aria-hidden="true">{DIBUJOS[REGLAS.find(([r]) => r.test(nombre))?.[1] ?? "tuerca"]}</svg>;
}
