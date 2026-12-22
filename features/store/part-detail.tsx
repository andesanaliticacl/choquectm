"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Icon } from "@/components/brand/art";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CompatBadge, DemoBadge, PartnerBadge, PriceTag, SectionTitle, SIZE_LABEL } from "@/components/ui/bits";
import { useApp } from "@/contexts/app-state";
import { OfferMeta } from "@/features/comparator/offer-meta";
import { today } from "@/utils/dates";
import { buildCatalog } from "./catalog";
import { AddToListButton } from "./offer-card";

export function PartDetail({ partId }: { partId: string }) {
  const { vehicle, parts, offers, stores } = useApp();
  const part = parts.find((p) => p.id === partId);
  if (!part) return <EmptyState title="No encontramos esa pieza."><Button asChild><Link href="/tienda">Volver a la tienda</Link></Button></EmptyState>;
  const entry = buildCatalog(vehicle, [part], offers, stores)[0]!;
  const facts: [string, string][] = [["Lado", part.side ?? "No aplica"], ["Tamaño", SIZE_LABEL[part.size]], ["Stock", entry.featured?.offer.stock === undefined ? "Por confirmar con la tienda" : `Quedan ${entry.featured.offer.stock} según la tienda`], ...(vehicle ? [
    ["Tu año", String(vehicle.year)], ["Tu fase", vehicle.phase ?? "Por confirmar"], ["Tu motor", vehicle.engine ?? "Por confirmar"]] as [string, string][] : [])];
  return (
    <div className="grid gap-7">
      <Link href="/tienda" className="flex min-h-12 items-center gap-2 justify-self-start font-bold"><ArrowLeft aria-hidden className="size-5" />Volver</Link>
      <Card featured className="grid gap-5 sm:grid-cols-[auto_1fr]">
        <Icon name={part.category} className="size-28" />
        <div className="grid justify-items-start gap-3">
          <h1 className="text-3xl">{part.name}</h1>
          {entry.featured ? <PriceTag amount={entry.featured.unitPrice} className="text-3xl" /> : <p className="text-xl font-bold">Sin precio aún</p>}
          {entry.status && <CompatBadge status={entry.status} />}
          {entry.reason && <p>{entry.reason}</p>}
          {entry.featured?.offer.isDemo && <DemoBadge>Oferta de demostración</DemoBadge>}
          {entry.status !== "INCOMPATIBLE" && <AddToListButton partId={part.id} />}
        </div>
      </Card>
      <section><SectionTitle>Detalle</SectionTitle><Card><dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">{facts.map(([k, val]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="font-semibold first-letter:uppercase">{val}</dd></div>)}</dl></Card></section>
      <section>
        <SectionTitle>Precios por tienda</SectionTitle>
        {entry.offers.length ? (
          <ul className="grid gap-3">{entry.offers.map((o) => (
            <li key={o.offer.id}><Card className="grid gap-2">
              <div className="flex flex-wrap items-baseline justify-between gap-3"><h3 className="text-xl">{o.store.name}</h3><PriceTag amount={o.unitPrice} /></div>
              <div className="flex flex-wrap gap-2"><CompatBadge status={o.compatibility.status} />{o.store.isPartner && <PartnerBadge />}{o.offer.isDemo && <DemoBadge>Demostración</DemoBadge>}</div>
              <p>{o.compatibility.reason}</p><OfferMeta offer={o.offer} today={today()} />
            </Card></li>))}</ul>
        ) : <Card><p>Nadie la ha cotizado todavía. Agrégala a tu lista y pide precios en un solo mensaje.</p></Card>}
      </section>
      <p className="text-muted">Política de devolución: por definir.</p>
    </div>
  );
}
