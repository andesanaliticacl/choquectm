"use client";
import { useRouter } from "next/navigation";
import { DemoTag } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { bajada } from "@/services/ofertas";
import { clp } from "@/utils/format";

/** Las mayores bajadas de precio según el historial. */
export default function Bajadas() {
  const { offers, history, stores, setBusqueda, setFiltroInicial } = useApp();
  const router = useRouter();
  const lista = offers
    .flatMap((o) => { const d = bajada(history, o.partId, o.storeId); const p = catalog.find((c) => c.id === o.partId); return d && p && !o.agotado ? [{ o, d, p }] : []; })
    .sort((a, b) => b.d.pct - a.d.pct)
    .filter((x, i, all) => all.findIndex((y) => y.p.id === x.p.id) === i)
    .slice(0, 4);
  if (!lista.length) return null;
  return (
    <section aria-label="Bajaron de precio" className="card">
      <div className="mb-2 flex items-center justify-between gap-2"><h2 className="font-extrabold">📉 Bajaron de precio</h2><DemoTag /></div>
      <div className="grid grid-cols-2 gap-2">
        {lista.map(({ o, d, p }) => (
          <button type="button" key={p.id} className="rounded-xl bg-petroleo-50 p-3 text-left" onClick={() => { setBusqueda(p.nombre); setFiltroInicial({}); router.push("/buscar"); }}>
            <span className="rounded-full bg-green-100 px-2 text-xs font-extrabold text-green-800">↓ {d.pct}%</span>
            <p className="mt-1 text-sm font-extrabold">{p.nombre}</p>
            <p className="text-lg font-extrabold">{clp(history.filter((h) => h.partId === p.id && h.storeId === o.storeId).sort((a, b) => a.date.localeCompare(b.date)).at(-1)!.price)}</p>
            <p className="text-xs text-petroleo-600"><s>{clp(d.antes)}</s> · {stores.find((s) => s.id === o.storeId)?.nombre}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
