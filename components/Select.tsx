"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { normalizar } from "@/utils/format";

interface Props {
  value: string; options: (string | [string, string])[]; onChange: (value: string) => void;
  label?: string; ariaLabel?: string; className?: string;
  /** Permite usar lo escrito aunque no esté en la lista */
  onCreate?: (text: string) => void;
}

/** Lista desplegable con buscador. */
export default function Select({ value, options, onChange, label, ariaLabel, className = "", onCreate }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const opts = options.map((o) => (typeof o === "string" ? ([o, o] as [string, string]) : o));
  const shown = opts.filter(([, l]) => normalizar(l).includes(normalizar(q.trim())));
  const current = opts.find(([v]) => v === value)?.[1] ?? "";
  const canCreate = !!onCreate && q.trim().length > 1 && !opts.some(([, l]) => normalizar(l) === normalizar(q.trim()));

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const pick = (v: string) => { onChange(v); setOpen(false); };
  const create = () => { onCreate!(q.trim()); setOpen(false); };

  return (
    <div ref={ref} className={`relative ${className}`}>
      {label && <span className="label">{label}</span>}
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel ?? label}
        className="input flex items-center justify-between gap-2 text-left"
        onClick={() => { setOpen(!open); setQ(""); setIndex(0); }}>
        <span className="truncate">{current || "—"}</span><ChevronDown size={15} className="shrink-0 opacity-60" />
      </button>
      {open && (
        <div className="absolute left-0 z-30 mt-1 w-full min-w-48 rounded-xl border border-petroleo-100 bg-white p-1 text-petroleo-900 shadow-lg">
          <input autoFocus className="input mb-1" placeholder="Buscar…" aria-label="Buscar en la lista" value={q}
            onChange={(e) => { setQ(e.target.value); setIndex(0); }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "ArrowDown") { e.preventDefault(); setIndex(Math.min(index + 1, shown.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIndex(Math.max(index - 1, 0)); }
              if (e.key === "Enter") { e.preventDefault(); if (shown[index]) pick(shown[index][0]); else if (canCreate) create(); }
            }} />
          <ul role="listbox" className="max-h-56 overflow-y-auto">
            {shown.map(([v, l], i) => (
              <li key={v} role="option" aria-selected={v === value}>
                <button type="button" onClick={() => pick(v)} className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-petroleo-50 ${i === index ? "bg-petroleo-50" : ""} ${v === value ? "font-bold" : ""}`}>{l}</button>
              </li>
            ))}
            {!shown.length && !canCreate && <li className="px-3 py-2 text-sm text-slate-500">Sin resultados.</li>}
          </ul>
          {canCreate && <button type="button" onClick={create} className="w-full rounded-lg px-3 py-2 text-left text-sm font-bold hover:bg-ambar-100">+ Agregar “{q.trim()}”</button>}
        </div>
      )}
    </div>
  );
}
