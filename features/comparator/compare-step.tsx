"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CompatBadge, DemoBadge, Notice, PartnerBadge, PriceTag, SectionTitle } from "@/components/ui/bits";
import { Segmented } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import { ManualQuoteDialog } from "@/features/cart/manual-quote-dialog";
import { PurchaseSteps } from "@/features/cart/purchase-steps";
import { RemovedParts, useRemovable } from "@/features/cart/removable";
import type { OptimizerResult, PricedOffer } from "@/services/optimizer";
import type { MaxStores } from "@/types";
import { cn } from "@/utils/cn";
import { today } from "@/utils/dates";
import { formatCLP } from "@/utils/money";
import { OfferMeta } from "./offer-meta";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function BestResult({ result }: { result: OptimizerResult }) {
  const { stores } = useApp();
  const { best, savings, baseline, withShipping } = result;
  const names = best.storeIds.map((id) => stores.find((s) => s.id === id)!.name);
  return (
    <Card featured className="grid gap-4">
      <div aria-live="polite">
        <h2 className="text-xl">Tu mejor combinación</h2>
        <p className="price font-display text-5xl leading-tight">{formatCLP(best.total)}</p>
        <p className="text-lg font-semibold">{plural(best.lines.length, "pieza", "piezas")} en {names.join(" y ")}. Precio final con IVA.</p>
      </div>
      {savings > 0 && (
        <Notice tone="green">
          <p className="text-lg font-bold">Podrías estar pagando {formatCLP(savings)} de más.</p>
          <p>Las mismas {best.lines.length} piezas, en su opción más cara, cuestan {formatCLP(baseline)}. Menos {formatCLP(best.total)}, te ahorras {formatCLP(savings)}.</p>
        </Notice>
      )}
      <ul className="grid gap-1">
        {best.storeIds.map((id, i) => {
          const lines = best.lines.filter((l) => l.store.id === id);
          return <li key={id} className="flex justify-between gap-4"><span>{names[i]} · {plural(lines.length, "pieza", "piezas")}</span><span className="price">{formatCLP(lines.reduce((a, l) => a + l.total, 0))}</span></li>;
        })}
        <li className="flex justify-between gap-4"><span>Despacho</span><span className="font-bold">{withShipping ? formatCLP(withShipping.shipping) : "Por cotizar"}</span></li>
      </ul>
      {best.lines.some((l) => l.offer.isDemo) && <DemoBadge>Incluye precios de demostración</DemoBadge>}
      <Button asChild size="lg"><Link href="/compras/comprar">Elegir esta compra<ArrowRight aria-hidden /></Link></Button>
    </Card>
  );
}

function OfferOption({ o, chosen }: { o: PricedOffer; chosen: boolean }) {
  return (
    <li className={cn("rounded-xl border-2 p-3", chosen ? "border-black bg-yellow/25" : "border-line")}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-bold">{o.store.name}{chosen && " · Elegida"}</span>
        <PriceTag amount={o.total} />
      </div>
      {o.quantity > 1 && <p className="text-muted">{o.quantity} × {formatCLP(o.unitPrice)}</p>}
      <div className="mt-1 flex flex-wrap gap-2">
        <CompatBadge status={o.compatibility.status} />
        {o.store.isPartner && <PartnerBadge />}
        {o.offer.isDemo && <DemoBadge>Demostración</DemoBadge>}
      </div>
      {o.compatibility.status !== "COMPATIBLE" && <p className="mt-1">{o.compatibility.reason}</p>}
      <OfferMeta offer={o.offer} today={today()} />
    </li>
  );
}

export function CompareStep() {
  const { items, parts, stores, result, preferences, savePreferences } = useApp();
  const { removed, remove, restore } = useRemovable();
  const [quoting, setQuoting] = useState<string>();
  const r = result!;
  const rows = items.flatMap((i) => { const part = parts.find((p) => p.id === i.partId); return part ? [{ part, offers: r.offersByPart.get(part.id) ?? [] }] : []; });
  const columns = stores.filter((s) => rows.some((row) => row.offers.some((o) => o.store.id === s.id)));
  const chosen = new Set(r.best.lines.map((l) => l.offer.id));

  if (!items.length && !removed.length) {
    return (
      <>
        <PurchaseSteps current={1} />
        <EmptyState title="Todavía no hay nada que comparar."><Button asChild><Link href="/compras">Armar mi lista</Link></Button></EmptyState>
      </>
    );
  }

  return (
    <>
      <PurchaseSteps current={1} />
      <h1 className="mb-5 text-3xl">Compara y elige</h1>
      <div className="grid gap-8">
        <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
          {r.best.lines.length ? <BestResult result={r} /> : (
            <Card featured><h2 className="text-xl">Aún no hay precios confirmados</h2><p className="mt-1">Pide precios a las tiendas y cárgalos aquí para armar tu compra.</p>
              <Button asChild className="mt-4"><Link href="/compras">Volver a mi lista</Link></Button></Card>
          )}
          <div className="grid gap-4">
            <Segmented label="Máximo de tiendas a visitar" value={String(preferences.maxStores ?? "sin")}
              onChange={(v) => savePreferences({ ...preferences, maxStores: v === "sin" ? null : (Number(v) as MaxStores) })}
              options={[{ value: "1", label: "1" }, { value: "2", label: "2" }, { value: "sin", label: "Sin límite" }]} />
            {r.best.uncovered.length > 0 && (
              <Notice><p className="font-bold">Con ese máximo quedan fuera:</p><p>{r.best.uncovered.map((p) => p.name).join(", ")}.</p></Notice>
            )}
            {r.singleStore.length > 0 && (
              <details className="rounded-2xl border-2 border-line bg-surface p-4">
                <summary className="flex min-h-8 items-center font-bold">¿Y si compro todo en una sola tienda?</summary>
                <ul className="mt-3 grid divide-y-2 divide-line">
                  {r.singleStore.map((s) => (
                    <li key={s.store.id} className="py-3">
                      <p className="flex justify-between gap-3 font-bold"><span>{s.store.name}</span><span className="price">{formatCLP(s.total)}</span></p>
                      <p>{s.missing.length ? `Cubre ${s.covered.length} de ${items.length}. Falta: ${s.missing.map((p) => p.name.toLowerCase()).join(", ")}.` : "Tiene todo."}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </div>

        <RemovedParts removed={removed} restore={restore} />

        {(r.toVerify.length > 0 || r.pending.length > 0) && (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {r.toVerify.length > 0 && (
              <section className="rounded-2xl border-2 border-amber bg-amber/10 p-4">
                <h2 className="text-xl">Por verificar</h2>
                <p>Podrían servir, pero confirma antes de comprar. No están en el total.</p>
                <ul className="mt-2 divide-y-2 divide-amber/40">
                  {r.toVerify.map((o) => (
                    <li key={o.offer.id} className="py-3">
                      <p className="flex justify-between gap-3 font-bold"><span>{o.part.name} · {o.store.name}</span><span className="price">{formatCLP(o.total)}</span></p>
                      <p>{o.compatibility.reason}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {r.pending.length > 0 && (
              <section className="rounded-2xl border-2 border-dashed border-muted p-4">
                <h2 className="text-xl">Pendientes de cotizar</h2>
                <p>{r.pending.length === 1 ? "Esta todavía no aparece." : "Estas todavía no aparecen."} ¡Sigamos buscando!</p>
                <ul className="mt-2 divide-y-2 divide-line">
                  {r.pending.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-2"><span className="font-bold">{p.name}</span>
                      <Button variant="secondary" className="shrink-0 px-3" onClick={() => setQuoting(p.id)}>Agregar precio</Button></li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        <section>
          <SectionTitle>Pieza por pieza</SectionTitle>
          <ul className="grid gap-4 lg:hidden">
            {rows.map(({ part, offers }) => (
              <li key={part.id}><Card>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-xl">{part.name}</h3>
                  <Button variant="ghost" size="icon" aria-label={`Quitar ${part.name}`} onClick={() => remove(part.id)}><Trash2 /></Button>
                </div>
                {offers.length ? <ul className="grid gap-2">{offers.map((o) => <OfferOption key={o.offer.id} o={o} chosen={chosen.has(o.offer.id)} />)}</ul> : <p className="font-semibold text-muted">Sin precio aún</p>}
              </Card></li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-2xl border-2 border-black bg-surface lg:block" tabIndex={0} role="region" aria-label="Tabla de precios por tienda">
            <table className="w-full border-collapse text-left">
              <thead className="bg-black text-white"><tr><th scope="col" className="p-3">Pieza</th>{columns.map((s) => <th key={s.id} scope="col" className="p-3">{s.name}</th>)}<th scope="col"><span className="sr-only">Quitar</span></th></tr></thead>
              <tbody>
                {rows.map(({ part, offers }) => (
                  <tr key={part.id} className="border-t-2 border-line align-top">
                    <th scope="row" className="p-3 font-bold">{part.name}</th>
                    {columns.map((s) => {
                      const cell = offers.filter((o) => o.store.id === s.id);
                      return (
                        <td key={s.id} className={cn("p-3", cell.some((o) => chosen.has(o.offer.id)) && "bg-yellow/30")}>
                          {cell.length ? cell.map((o) => (
                            <div key={o.offer.id} className="mb-2 grid justify-items-start gap-1 last:mb-0">
                              <PriceTag amount={o.total} />
                              {o.quantity > 1 && <span className="text-muted">{o.quantity} × {formatCLP(o.unitPrice)}</span>}
                              <CompatBadge status={o.compatibility.status} />
                              {o.compatibility.status !== "COMPATIBLE" && <p>{o.compatibility.reason}</p>}
                              {o.offer.isDemo && <DemoBadge>Demostración</DemoBadge>}
                              <OfferMeta offer={o.offer} today={today()} />
                            </div>
                          )) : <span className="text-muted">Sin precio aún</span>}
                        </td>
                      );
                    })}
                    <td className="p-1"><Button variant="ghost" size="icon" aria-label={`Quitar ${part.name}`} onClick={() => remove(part.id)}><Trash2 /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      {quoting && <ManualQuoteDialog open partId={quoting} onOpenChange={() => setQuoting(undefined)} />}
    </>
  );
}
