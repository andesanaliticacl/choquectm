import Link from "next/link";
import { ArrowRight, BadgeCheck, Plus } from "lucide-react";
import { PartnerLogo } from "@/components/brand/partner-logo";
import { SectionTitle } from "@/components/ui/bits";
import type { Offer, Store } from "@/types";
import { cn } from "@/utils/cn";

const TONES = ["bg-red-text", "bg-teal", "bg-ink"];

export function StoreCards({ stores, offers }: { stores: Store[]; offers: Offer[] }) {
  const sorted = [...stores].sort((a, b) => Number(b.isPartner) - Number(a.isPartner));
  return (
    <section>
      <SectionTitle>Tiendas y talleres</SectionTitle>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {sorted.map((s, i) => {
          const workshop = s.kind === "taller";
          const own = offers.filter((o) => o.storeId === s.id);
          const hasPrices = own.length > 0;
          const action = workshop ? "Agendar" : !hasPrices ? "Sin precios aún" : own.every((o) => o.isDemo) ? "Ver tienda" : "Ver precios";
          const body = <>
            <span className="flex min-h-7 items-center gap-1 self-start font-bold text-white">{s.isPartner && <><BadgeCheck aria-hidden className="size-5 text-yellow" />Partner</>}</span>
            <span className="grid h-28 w-full place-items-center rounded-xl border-2 border-black bg-white p-2">
              {s.isPartner ? <PartnerLogo storeId={s.id} name="" className="h-24 w-full" /> : <span aria-hidden className="font-display text-xl leading-tight text-black sm:text-2xl">{s.name}</span>}
            </span>
            <span className={cn("flex flex-1 items-center font-bold leading-tight text-white", !s.isPartner && "sr-only")}>{s.name}</span>
            <span className={cn("mt-auto flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl border-2 font-bold", workshop || hasPrices ? "border-black bg-yellow text-black" : "border-white/60 text-white")}>
              {action}{(workshop || hasPrices) && <ArrowRight aria-hidden className="size-5" />}
            </span>
          </>;
          const card = cn("flex h-full flex-col items-center gap-2 rounded-2xl border-[3px] border-black p-3 text-center shadow-hard", TONES[i % TONES.length]);
          return <li key={s.id}>{workshop || hasPrices
            ? <Link href={workshop ? "/tienda?tab=servicios#taller" : `/tienda?tienda=${s.id}`} className={card}>{body}</Link>
            : <div className={card}>{body}</div>}</li>;
        })}
        <li><Link href="/sumate?tipo=colaboracion" className="flex h-full min-h-16 flex-col items-center justify-center gap-3 rounded-2xl border-[3px] border-dashed border-black p-3 text-center font-bold leading-tight transition-colors duration-300 hover:bg-yellow/20">
          <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-black bg-yellow"><Plus aria-hidden /></span>Incluir colaboración
        </Link></li>
      </ul>
    </section>
  );
}
