import { useId } from "react";
import type { Vehicle } from "@/types";

/** Siluetas de perfil (frente a la izquierda). Cada una con carrocería, vidrios y líneas propias. */
const FORMAS: Record<Vehicle["tipo"], { body: string; glass: string[]; lines: string; wheels: [number, number]; r: number }> = {
  "Sedán": { body: "M8 72V63q1-9 12-11l30-7q14-17 34-20h34q18 1 34 19l30 5q11 2 12 13v10q-1 4-6 4H12q-4 0-4-4z",
    glass: ["M59 45q12-13 27-15h12v15z", "M103 30h14q13 1 25 15h-39z"], lines: "M100 46v27M55 50h122M111 53h9M67 53h9", wheels: [48, 154], r: 13 },
  Hatchback: { body: "M14 72V62q1-9 12-11l28-7q16-19 36-20h50q18 1 26 18l14 16q6 5 6 13v1q-1 4-6 4H18q-4 0-4-4z",
    glass: ["M63 44q13-14 28-15h13v15z", "M109 29h31q11 1 18 15h-49z"], lines: "M106 45v28M58 49h112M117 52h9M72 52h9", wheels: [52, 150], r: 13 },
  SUV: { body: "M10 71V55q2-9 14-11l28-5 19-18q5-4 12-4h70q12 1 17 10l13 22q7 4 7 13v9q-1 5-7 5H16q-6 0-6-5z",
    glass: ["M61 39l16-15q3-2 8-2h18v17z", "M108 22h36v17h-36z", "M149 22h4q8 1 12 8l5 9h-21z"], lines: "M105 40v32M15 56h170M116 45h10M72 45h10", wheels: [48, 154], r: 15 },
  Camioneta: { body: "M8 71V55q2-9 14-10l24-3 17-21q4-4 11-4h32q9 1 9 10v19h72q6 1 6 7v18q-1 5-7 5H14q-6 0-6-5z",
    glass: ["M55 42l14-17q2-2 6-2h15v19z", "M95 23h9q6 0 6 6v13H95z"], lines: "M92 44v28M115 52h72M12 56h103M99 48h9M73 48h9", wheels: [46, 156], r: 15 },
  "Furgón": { body: "M10 72V54q1-7 7-12l22-22q6-6 16-6h122q12 1 12 13v45q-1 5-7 5H16q-6 0-6-5z",
    glass: ["M24 43l20-20q3-3 9-3h11v23z", "M70 20h34v23H70z", "M110 20h34v23h-34z", "M150 20h24q6 0 6 6v17h-30z"], lines: "M67 45v29M107 45v29M147 45v29M14 52h172M97 57h8", wheels: [46, 154], r: 14 },
};

export function CarDrawing({ tipo, color = "#64748b", className = "" }: { tipo: Vehicle["tipo"]; color?: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const f = FORMAS[tipo] ?? FORMAS["Sedán"];
  return (
    <svg viewBox="0 0 200 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`b${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id={`g${id}`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f0f9ff" /><stop offset="1" stopColor="#7dabc9" /></linearGradient>
      </defs>
      <ellipse cx="100" cy="89" rx="94" ry="5" fill="#000" opacity=".2" />
      <path d={f.body} fill={color} style={{ transition: "fill .4s" }} />
      <path d={f.body} fill={`url(#b${id})`} stroke="#111827" strokeWidth="1.4" strokeLinejoin="round" />
      {f.glass.map((d) => <path key={d} d={d} fill={`url(#g${id})`} stroke="#111827" strokeWidth="1.2" strokeLinejoin="round" />)}
      <path d={f.lines} fill="none" stroke="#111827" strokeOpacity=".4" strokeWidth="1.3" strokeLinecap="round" />
      {/* focos y parachoques */}
      <path d="M11 57h10l-2 6h-8z" fill="#fef3c7" stroke="#111827" strokeWidth=".8" />
      <rect x="184" y="56" width="6" height="8" rx="2" fill="#ef4444" stroke="#111827" strokeWidth=".8" />
      <rect x="10" y="68" width="180" height="5" rx="2.5" fill="#1f2937" />
      {f.wheels.map((x) => (
        <g key={x}>
          <circle cx={x} cy={74} r={f.r + 3} fill="#111827" opacity=".55" />
          <circle cx={x} cy={75} r={f.r} fill="#1f2937" />
          <circle cx={x} cy={75} r={f.r * 0.62} fill="#d1d5db" stroke="#6b7280" strokeWidth="1" />
          {[0, 72, 144, 216, 288].map((a) => <rect key={a} x={x - 1.2} y={75 - f.r * 0.55} width="2.4" height={f.r * 0.55} fill="#6b7280" transform={`rotate(${a} ${x} 75)`} />)}
          <circle cx={x} cy={75} r="2.2" fill="#374151" />
        </g>
      ))}
    </svg>
  );
}
