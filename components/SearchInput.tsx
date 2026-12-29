"use client";
import { useState } from "react";
import { catalog } from "@/mock/seed";
import { normalizar } from "@/utils/format";

/** Campo de búsqueda que sugiere repuestos mientras se escribe. */
export default function SearchInput({ value, onChange, onPick, placeholder }: { value: string; onChange: (v: string) => void; onPick?: (v: string) => void; placeholder: string }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const q = normalizar(value.trim());
  const direct = q.length < 2 ? [] : catalog.filter((p) => q.split(/\s+/).every((t) => normalizar(`${p.nombre} ${p.aliases}`).includes(t)));
  // Primero las coincidencias; después, piezas de la misma zona del auto.
  const related = direct.length ? catalog.filter((p) => !direct.includes(p) && direct.some((d) => d.zona === p.zona && d.zona !== "Otros")) : [];
  const list = [...direct.map((p) => ({ p, extra: false })), ...related.map((p) => ({ p, extra: true }))].slice(0, 7);
  const show = open && list.length > 0;
  const pick = (name: string) => { onChange(name); setOpen(false); setIndex(-1); onPick?.(name); };

  return (
    <div className="relative w-full text-left">
      <input className="h-12 w-full rounded-full border border-white/40 bg-panel pl-5 pr-20 text-base text-white outline-none placeholder:text-white/70 focus:border-ambar-400" role="combobox" aria-expanded={show} aria-label="Repuesto que buscas" autoComplete="off" placeholder={placeholder} value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setIndex(-1); }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (!show) return;
          if (e.key === "Escape") setOpen(false);
          if (e.key === "ArrowDown") { e.preventDefault(); setIndex(Math.min(index + 1, list.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setIndex(Math.max(index - 1, -1)); }
          if (e.key === "Enter" && index >= 0) { e.preventDefault(); pick(list[index].p.nombre); }
        }} />
      {show && (
        <ul role="listbox" className="absolute left-0 z-30 mt-1 w-full rounded border border-petroleo-100 bg-carta p-1 text-petroleo-900 shadow-lg">
          {list.map(({ p, extra }, i) => (
            <li key={p.id} role="option" aria-selected={i === index}>
              {/* onMouseDown: elegir antes de que el campo pierda el foco */}
              <button type="button" onMouseDown={(e) => { e.preventDefault(); pick(p.nombre); }} className={`flex w-full justify-between gap-2 rounded-lg px-3 py-2 text-sm hover:bg-petroleo-50 ${i === index ? "bg-petroleo-50" : ""}`}>
                <span className={extra ? "" : "font-bold"}>{p.nombre}</span>
                <span className="text-xs text-petroleo-600">{extra ? "relacionado" : p.zona}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
