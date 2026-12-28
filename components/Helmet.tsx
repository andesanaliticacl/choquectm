"use client";
export interface Casco { color: string; emblema: string }
export const CASCO_COLORES = ["#dc2626", "#2563eb", "#ffc712", "#15803d", "#7c3aed", "#f97316", "#0f172a", "#e2e8f0"];
export const EMBLEMAS = ["🏁", "⚡", "🔥", "⭐", "🐺", "🦅", "7", "23"];

export function Helmet({ casco, size = 48 }: { casco: Casco; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Casco de piloto">
      <path d="M8 56C8 28 28 10 54 10s40 20 40 46v14q0 12-12 14l-26 5q-24 3-38-9Q8 70 8 56z" fill={casco.color} stroke="#0f172a" strokeWidth="4" />
      <path d="M45 37h47q4 10 2 22l-44 4q-12-2-12-14t7-12z" fill="#bae6fd" stroke="#0f172a" strokeWidth="4" />
      <path d="M18 33Q34 16 60 14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7" />
      <circle cx="28" cy="62" r="15" fill="#fff" stroke="#0f172a" strokeWidth="3" />
      <text x="28" y="68" textAnchor="middle" fontSize="16" fontWeight="900" fill="#0f172a">{casco.emblema}</text>
    </svg>
  );
}

export function HelmetPicker({ value, onChange }: { value: Casco; onChange: (c: Casco) => void }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-center"><Helmet casco={value} size={110} /></div>
      <div className="flex flex-wrap justify-center gap-2">{CASCO_COLORES.map((color) => <button key={color} type="button" aria-label={`Color ${color}`} aria-pressed={value.color === color} onClick={() => onChange({ ...value, color })} className={`h-10 w-10 rounded-full border-4 ${value.color === color ? "border-amber-400" : "border-slate-300"}`} style={{ background: color }} />)}</div>
      <div className="flex flex-wrap justify-center gap-2">{EMBLEMAS.map((emblema) => <button key={emblema} type="button" aria-label={`Emblema ${emblema}`} aria-pressed={value.emblema === emblema} onClick={() => onChange({ ...value, emblema })} className={`h-11 w-11 rounded-xl border-2 bg-white text-lg font-black text-slate-900 ${value.emblema === emblema ? "border-amber-400 ring-2 ring-amber-400" : "border-slate-200"}`}>{emblema}</button>)}</div>
    </div>
  );
}
