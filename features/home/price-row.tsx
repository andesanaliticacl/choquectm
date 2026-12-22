import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Icon } from "@/components/brand/art";
import { Button } from "@/components/ui/button";
import { CompatBadge, DemoBadge, SectionTitle } from "@/components/ui/bits";
import type { CatalogEntry } from "@/features/store/catalog";
import type { Vehicle } from "@/types";
import { formatCLP } from "@/utils/money";

/** Con auto, solo lo confirmado para él. Sin auto, lo que tiene precio, diciendo para qué auto se cotizó. */
function priced(catalog: CatalogEntry[], hasCar: boolean) {
  return catalog
    .filter((e) => e.part.side !== "derecho") // el par izquierdo ya lo muestra
    .flatMap((entry) => {
      const offers = entry.offers.filter((o) => (hasCar ? o.compatibility.status === "COMPATIBLE" : !o.offer.isDemo && !o.offer.isManual)).sort((a, b) => a.unitPrice - b.unitPrice);
      return offers[0] ? [{ part: entry.part, best: offers[0], stores: new Set(offers.map((o) => o.store.id)).size }] : [];
    })
    .sort((a, b) => Number(!!a.best.offer.isDemo) - Number(!!b.best.offer.isDemo) || b.stores - a.stores)
    .slice(0, 8);
}

export function PriceRow({ catalog, vehicle }: { catalog: CatalogEntry[]; vehicle?: Vehicle }) {
  const list = priced(catalog, !!vehicle);
  if (!list.length) return null;
  return (
    <section>
      <SectionTitle action={<Link href="/tienda" className="flex min-h-12 shrink-0 items-center gap-1 whitespace-nowrap font-bold">Ver todos<ChevronRight aria-hidden className="size-5" /></Link>}>
        {vehicle ? `Repuestos para tu ${vehicle.nickname || vehicle.model}` : "Repuestos con precio"}
      </SectionTitle>
      <ul tabIndex={0} aria-label="Repuestos, desliza para ver más" className="relative -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3">
        {list.map(({ part, best, stores }) => {
          const { make, model, quotedForYears, quotedForEngines } = best.offer.fitment;
          return (
            <li key={part.id} className="flex w-48 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border-[3px] border-black bg-surface lg:w-56">
              <span className="grid place-items-center border-b-[3px] border-black bg-white py-5"><Icon name={part.category} className="size-24" /></span>
              <div className="flex flex-1 flex-col gap-1 p-3">
                <h3 className="text-lg">{part.name}</h3>
                <p className="mt-auto pt-1 leading-tight"><span className="block text-muted">{stores > 1 ? "Desde" : best.store.name}</span><span className="price text-2xl">{formatCLP(best.unitPrice)}</span></p>
                {vehicle ? <div><CompatBadge status="COMPATIBLE" /></div> : <p className="font-semibold text-muted">{[make, model, quotedForYears?.join(", ")].filter(Boolean).join(" ")}{quotedForEngines && `, motor ${quotedForEngines.join(", ")}`}</p>}
                {best.offer.isDemo && <div><DemoBadge>Demostración</DemoBadge></div>}
                <Button asChild className="mt-2 w-full px-2"><Link href={`/tienda/${part.id}`} aria-label={`Ver precios de ${part.name}`}>{stores > 1 ? `Ver ${stores} precios` : "Ver precio"}</Link></Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
