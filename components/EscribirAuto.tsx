"use client";
import { useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { sugerirAutos, type AutoSugerido } from "@/services/escribirAuto";

/** Lo más rápido para agregar el auto: escribirlo como uno lo dice y tocar la sugerencia. */
export default function EscribirAuto({ onAuto }: { onAuto: (a: AutoSugerido & { anio: number }) => void }) {
  const [texto, setTexto] = useState("");
  const [faltaAnio, setFaltaAnio] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const opciones = sugerirAutos(texto);
  const elegir = (a: AutoSugerido) => {
    if (a.anio) return onAuto({ ...a, anio: a.anio });
    setTexto(`${a.marca} ${a.modelo} `); setFaltaAnio(true); input.current?.focus();
  };
  const sinCalce = texto.trim().length > 2 && !opciones.length;

  return (
    <div className="mb-6">
      <label htmlFor="escribir-auto" className="text-xl font-bold">Escribe tu auto y el año</label>
      <input ref={input} id="escribir-auto" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="done" placeholder="Ej: foton midi 2019" value={texto}
        className="mt-2 min-h-14 w-full rounded bg-white px-3 text-xl font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-500 focus:ring-4 focus:ring-ambar-400"
        onChange={(e) => { setTexto(e.target.value); setFaltaAnio(false); }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (opciones[0]) elegir(opciones[0]); } }} />
      <p role="status" className="mt-2 text-white/80">{faltaAnio ? "Ahora agrega el año, por ejemplo 2019." : sinCalce ? "No lo tenemos en la lista. Elige la marca aquí abajo." : ""}</p>
      {opciones.length > 0 && (
        <ul className="overflow-hidden rounded border-2 border-white/15">
          {opciones.map((a) => (
            <li key={a.marca + a.modelo} className="border-b border-white/15 last:border-0">
              <button type="button" onClick={() => elegir(a)} className="flex min-h-14 w-full items-center justify-between gap-3 bg-white/5 px-4 text-left text-lg font-bold hover:bg-white/10">
                <span>{a.marca} {a.modelo} {a.anio ?? <span className="font-normal text-white/70">¿qué año?</span>}</span><ChevronRight size={20} className="shrink-0 text-ambar-400" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
