"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck, CircleHelp, MessageCircle, Minus, PhoneCall, Plus, Search, Trash2 } from "lucide-react";
import { Icon } from "@/components/brand/art";
import { Button } from "@/components/ui/button";
import { Card, CompatBadge, DemoBadge, SectionTitle } from "@/components/ui/bits";
import { Dialog } from "@/components/ui/dialog";
import { Input, Segmented } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import { buildCatalog, matches } from "@/features/store/catalog";
import { TEMPLATES } from "@/mock/seed";
import type { PricedOffer } from "@/services/optimizer";
import type { ListItem, Part } from "@/types";
import { cn } from "@/utils/cn";
import { formatCLP } from "@/utils/money";
import { ManualQuoteDialog } from "./manual-quote-dialog";
import { PurchaseSteps } from "./purchase-steps";
import { RemovedParts, useRemovable } from "./removable";
import { RequestPricesDialog } from "./request-prices-dialog";

const TEMPLATE_ICON = { frontal: "carroceria", trasero: "luces", mantencion: "filtros" } as const;

export function TemplatePicker() {
  const { addParts } = useApp();
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {TEMPLATES.map((t) => (
        <button key={t.id} type="button" onClick={() => addParts(t.partIds)}
          className="flex min-h-20 items-center gap-3 rounded-2xl border-[3px] border-black bg-surface p-3 text-left shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none">
          <Icon name={TEMPLATE_ICON[t.id]} className="size-12 shrink-0" />
          <span><span className="block font-display text-lg font-normal leading-tight">{t.name}</span><span className="text-muted">{t.partIds.length} piezas</span></span>
        </button>
      ))}
    </div>
  );
}

function AddPartDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const app = useApp();
  const [query, setQuery] = useState("");
  const options = buildCatalog(app.vehicle, app.parts, app.offers, app.stores)
    .filter((e) => e.status !== "INCOMPATIBLE" && !app.items.some((i) => i.partId === e.part.id) && matches(e.part, query));
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Agregar una pieza">
      <Input label="¿Qué pieza buscas?" type="search" placeholder="Capó, óptico, radiador" value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul className="mt-3 grid divide-y-2 divide-line">
        {options.map(({ part }) => (
          <li key={part.id} className="flex items-center justify-between gap-3 py-2">
            <span className="font-semibold">{part.name}</span>
            <Button variant="secondary" size="icon" aria-label={`Agregar ${part.name}`} onClick={() => app.addParts([part.id])}><Plus /></Button>
          </li>
        ))}
        {!options.length && <li className="py-4">No encontramos esa pieza. Prueba con otro nombre.</li>}
      </ul>
    </Dialog>
  );
}

function ItemRow({ item, part, offer, onRemove, onQuote }: { item: ListItem; part: Part; offer?: PricedOffer; onRemove: () => void; onQuote: () => void }) {
  const { updateItem } = useApp();
  const { quantity } = item;
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <Icon name={part.category} className="size-12 shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg">{part.name}</h3>
          {offer ? <p><span className="price text-lg">{formatCLP(offer.total)}</span> <span className="font-semibold text-muted">{offer.store.name}</span></p>
            : <Button variant="secondary" className="mt-1 min-h-12 px-3" onClick={onQuote}><Plus aria-hidden />Agregar precio</Button>}
          {offer?.compatibility.status === "VERIFY" && <div className="mt-1"><CompatBadge status="VERIFY" /></div>}
          {offer?.offer.isDemo && <div className="mt-1"><DemoBadge>Demostración</DemoBadge></div>}
        </div>
        <Button variant="ghost" size="icon" aria-label={`Quitar ${part.name}`} onClick={onRemove}><Trash2 /></Button>
      </div>
      <details>
        <summary className="flex min-h-12 items-center gap-1 pl-15 font-semibold text-muted">{quantity} {quantity === 1 ? "unidad" : "unidades"}{!item.required && " · Opcional"}{item.note && " · Con nota"}<span className="font-bold text-black underline underline-offset-4">Editar</span></summary>
        <div className="grid gap-4 py-2">
          <div role="group" aria-label={`Cantidad de ${part.name}`} className="flex items-center gap-3">
            <Button variant="secondary" size="icon" aria-label="Una menos" disabled={quantity <= 1} onClick={() => updateItem(part.id, { quantity: quantity - 1 })}><Minus /></Button>
            <span aria-live="polite" className="price min-w-8 text-center text-xl">{quantity}</span>
            <Button variant="secondary" size="icon" aria-label="Una más" disabled={quantity >= 20} onClick={() => updateItem(part.id, { quantity: quantity + 1 })}><Plus /></Button>
          </div>
          <Segmented label="¿Es necesaria?" value={item.required ? "si" : "no"} onChange={(v) => updateItem(part.id, { required: v === "si" })}
            options={[{ value: "si", label: "Necesaria" }, { value: "no", label: "Opcional" }]} />
          <Input label="Nota" maxLength={140} value={item.note} onChange={(e) => updateItem(part.id, { note: e.target.value })} />
        </div>
      </details>
    </li>
  );
}

export function ListStep() {
  const { items, parts, vehicle, result, orders } = useApp();
  const [dialog, setDialog] = useState<"add" | "request" | null>(null);
  const [quoting, setQuoting] = useState<string>();
  const { removed, remove, restore } = useRemovable();
  const toggle = (name: typeof dialog) => (open: boolean) => setDialog(open ? name : null);
  const r = result!;
  const best = r.best.lines;
  const rows = items.flatMap((item) => {
    const part = parts.find((p) => p.id === item.partId);
    if (!part) return [];
    const usable = (r.offersByPart.get(part.id) ?? []).filter((o) => o.compatibility.status !== "INCOMPATIBLE");
    const offer = best.find((l) => l.part.id === part.id) ?? usable.find((o) => o.compatibility.status === "COMPATIBLE") ?? usable[0];
    return [{ item, part, offer }];
  });
  const have = rows.filter((x) => x.offer);
  const missing = rows.filter((x) => !x.offer);
  const mine = orders.filter((o) => o.vehicleId === vehicle?.id);
  const group = (title: string, list: typeof rows, ok: boolean) => list.length > 0 && (
    <Card className={cn("border-black", !ok && "border-dashed")}>
      <h2 className={cn("flex items-center gap-2 text-2xl", ok ? "text-green-text" : "text-amber-text")}>{ok ? <CircleCheck aria-hidden /> : <CircleHelp aria-hidden />}{title} ({list.length})</h2>
      <ul className="divide-y-2 divide-line">{list.map((x) => <ItemRow key={x.part.id} {...x} onRemove={() => remove(x.part.id)} onQuote={() => setQuoting(x.part.id)} />)}</ul>
      {!ok && (
        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => setDialog("request")}><MessageCircle aria-hidden />Pedir precios</Button>
        </div>
      )}
    </Card>
  );

  return (
    <>
      {items.length > 0 && <PurchaseSteps current={0} />}
      <div className={cn("grid gap-5", items.length > 0 && "pb-20 lg:pb-0")}>
        <h1 className="text-3xl">{items.length ? "Tu carro" : "Tu carro está vacío"}</h1>
        {!items.length && (
          <>
            <Button asChild size="lg"><Link href="/tienda"><Search aria-hidden />Buscar repuestos</Link></Button>
            <h2 className="text-2xl">O parte con una lista</h2>
            <TemplatePicker />
          </>
        )}
        <RemovedParts removed={removed} restore={restore} />
        {group("Lo tenemos", have, true)}
        {group("Nos falta", missing, false)}
        {items.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant="secondary" onClick={() => setDialog("add")}><Plus aria-hidden />Agregar una pieza</Button>
            <Button variant="secondary" onClick={() => setQuoting("")}><PhoneCall aria-hidden />Agregar cotización</Button>
          </div>
        )}
        {items.length > 0 && (
          <div className="fixed inset-x-0 bottom-18 z-30 flex items-center justify-between gap-3 border-t-[3px] border-black bg-surface px-4 py-3 lg:static lg:rounded-2xl lg:border-[3px] lg:shadow-hard">
            <p aria-live="polite" className="leading-tight"><span className="block font-semibold text-muted">Mejor precio</span>{best.length ? <span className="price text-2xl">{formatCLP(r.best.total)}</span> : <span className="font-bold">Sin precio aún</span>}</p>
            <Button asChild size="lg"><Link href="/compras/comparar">Comparar<ArrowRight aria-hidden /></Link></Button>
          </div>
        )}
        {mine.length > 0 && (
          <section>
            <SectionTitle>Tus pedidos</SectionTitle>
            <ul className="grid gap-3">
              {mine.map((o) => (
                <li key={o.id}><Link href={`/compras/listo/${o.id}`} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-line bg-surface p-4 hover:border-black">
                  <span className="font-bold">Demostración · {o.lines.length} piezas</span><span className="price">{formatCLP(o.total)}</span>
                </Link></li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <AddPartDialog open={dialog === "add"} onOpenChange={toggle("add")} />
      {dialog === "request" && <RequestPricesDialog open onOpenChange={toggle("request")} />}
      {quoting !== undefined && <ManualQuoteDialog open partId={quoting} onOpenChange={() => setQuoting(undefined)} />}
    </>
  );
}
