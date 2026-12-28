"use client";
import { useEffect, useState } from "react";
import { Car, HelpCircle, Scale, Search, X } from "lucide-react";

const pasos = [
  ["Guarda tu nave", "Registra tu auto una sola vez.", Car],
  ["Encuentra tus repuestos", "Busca, o pega tu propia lista.", Search],
  ["Compara y ahorra", "Ve la combinación más conveniente.", Scale],
] as const;

/** Ventana que aparece al entrar y se puede reabrir con el botón. Sola, solo la primera visita. */
export default function ComoFunciona() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      if (!localStorage.getItem("quedeenpana:ayuda")) { setOpen(true); localStorage.setItem("quedeenpana:ayuda", "1"); }
    } catch { setOpen(true); }
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="fixed right-28 top-3 z-30 inline-flex items-center gap-1 rounded-full border border-petroleo-100 bg-white px-3 py-1.5 text-xs font-bold text-petroleo-900 shadow-suave">
        <HelpCircle size={15} /><span className="sr-only sm:not-sr-only">¿Cómo funciona?</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Cómo funciona" className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 text-petroleo-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Cómo funciona</h2>
              <button type="button" aria-label="Cerrar" className="btn-soft" onClick={() => setOpen(false)}><X size={17} /></button>
            </div>
            {pasos.map(([t, d, Icon], i) => (
              <div key={t} className="flex gap-3 border-t border-petroleo-100 py-3">
                <Icon className="shrink-0 text-ambar-500" />
                <div><p className="font-extrabold">{i + 1}. {t}</p><p className="text-sm text-petroleo-600">{d}</p></div>
              </div>
            ))}
            <button type="button" autoFocus className="btn-primary w-full" onClick={() => setOpen(false)}>Entendido</button>
          </div>
        </div>
      )}
    </>
  );
}
