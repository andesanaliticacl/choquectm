"use client";
import { useEffect, useState } from "react";
import { Car, Scale, Search, X } from "lucide-react";

const pasos = [
  ["Agrega tu auto", "Registra tu auto una sola vez.", Car],
  ["Encuentra tus repuestos", "Busca, o pega tu propia lista.", Search],
  ["Compara y ahorra", "Ve la combinación más conveniente.", Scale],
] as const;

/** Enlace que abre la explicación en tres pasos. */
export default function ComoFunciona({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>Cómo funciona</button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Cómo funciona" className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-carta p-5 text-petroleo-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xl font-bold">Cómo funciona</h2>
              <button type="button" aria-label="Cerrar" className="btn-soft" onClick={() => setOpen(false)}><X size={17} /></button>
            </div>
            {pasos.map(([t, d, Icon], i) => (
              <div key={t} className="flex gap-3 border-t border-petroleo-100 py-3">
                <Icon className="shrink-0 text-ambar-500" />
                <div><p className="font-bold">{i + 1}. {t}</p><p className="text-sm text-petroleo-600">{d}</p></div>
              </div>
            ))}
            <button type="button" autoFocus className="btn-primary w-full" onClick={() => setOpen(false)}>Entendido</button>
          </div>
        </div>
      )}
    </>
  );
}
