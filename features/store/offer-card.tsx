"use client";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { Icon } from "@/components/brand/art";
import { Button } from "@/components/ui/button";
import { Card, CompatBadge, DemoBadge, PriceTag } from "@/components/ui/bits";
import { useApp } from "@/contexts/app-state";
import type { CatalogEntry } from "./catalog";

export function AddToListButton({ partId, className }: { partId: string; className?: string }) {
  const { items, addParts, vehicle } = useApp();
  if (!vehicle) return <Button asChild className={className}><Link href="/guardar-auto">Guardar mi auto</Link></Button>;
  if (items.some((i) => i.partId === partId)) {
    return <Button asChild variant="secondary" className={className}><Link href="/compras"><Check aria-hidden />En tu carro</Link></Button>;
  }
  return <Button className={className} onClick={() => addParts([partId])}><Plus aria-hidden />Agregar</Button>;
}

/** `otherCar`: la búsqueda es para un auto que no es el activo, así que no va a su carro. */
export function OfferCard({ entry, otherCar }: { entry: CatalogEntry; otherCar?: boolean }) {
  const { part, featured, status, offers } = entry;
  const usable = offers.filter((o) => o.compatibility.status !== "INCOMPATIBLE");
  const max = Math.max(0, ...usable.filter((o) => o.compatibility.status === "COMPATIBLE").map((o) => o.unitPrice));
  return (
    <Card className="flex h-full flex-col gap-2 p-3 sm:p-4">
      <Link href={`/tienda/${part.id}`} className="grid gap-2 underline-offset-4 hover:underline">
        <span className="grid place-items-center rounded-xl bg-bg py-4"><Icon name={part.category} className="size-16" /></span>
        <h3 className="text-lg">{part.name}</h3>
      </Link>
      {featured
        ? <div><PriceTag amount={featured.unitPrice} reference={status === "COMPATIBLE" ? max : undefined} className="flex flex-wrap items-baseline text-xl" /><p className="truncate font-semibold text-muted">{featured.store.name}{featured.store.isPartner && " · Partner"}</p></div>
        : <p className="font-bold text-muted">Sin precio aún</p>}
      {status && <div><CompatBadge status={status} /></div>}
      {featured?.offer.isDemo && <div><DemoBadge>Demostración</DemoBadge></div>}
      {usable.length > 1 && <Link href={`/tienda/${part.id}`} className="flex min-h-10 items-center font-bold underline underline-offset-4">Comparar {usable.length} tiendas</Link>}
      <div className="mt-auto pt-1">
        {status !== "INCOMPATIBLE" && (otherCar
          ? <Button asChild variant="secondary" className="w-full px-2"><Link href="/guardar-auto">Guardar auto</Link></Button>
          : <AddToListButton partId={part.id} className="w-full px-2" />)}
      </div>
    </Card>
  );
}
