"use client";
import { useIrABuscar } from "@/components/useIrABuscar";
import Colaboradores from "@/components/Colaboradores";
import { MARCAS, MARCHA_BLANCA } from "@/config";
import { marchaBlanca } from "@/services/marcha";
import { fecha } from "@/utils/format";

export default function MarchaBlanca() {
  const ir = useIrABuscar();
  const m = marchaBlanca(MARCHA_BLANCA.inicio, MARCHA_BLANCA.meses);
  return (
    <section aria-label="Marcha blanca y colaboradores" className="card min-w-0 border-2 border-ambar-400">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-panel px-4 py-2 text-center text-white"><p className="text-3xl font-black text-ambar-300">{m.dias}</p><p className="text-[10px] font-bold uppercase">días</p></div>
        <div className="flex-1">
          <p className="font-extrabold">🚧 Estamos en marcha blanca</p>
          <p className="text-xs text-petroleo-600">{m.dias > 0 ? `Termina el ${fecha(m.termina)}.` : "La marcha blanca terminó."}</p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-petroleo-100"><div className="h-full bg-ambar-400" style={{ width: `${m.avance}%` }} /></div>
        </div>
      </div>
      <h2 className="label mt-4">Colaboradores · toca para ver</h2>
      <Colaboradores />
      <h2 className="label mt-3">Marcas disponibles · toca para ver</h2>
      <div className="flex flex-wrap gap-2">{MARCAS.map((x) => <button type="button" key={x} onClick={() => ir({ marca: x })} className="rounded-full bg-petroleo-800 px-4 py-1.5 text-sm font-black uppercase tracking-wide text-white">{x} ›</button>)}</div>
    </section>
  );
}
