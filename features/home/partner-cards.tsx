import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { PartnerLogo } from "@/components/brand/partner-logo";
import { SectionTitle } from "@/components/ui/bits";
import type { Store } from "@/types";
import { cn } from "@/utils/cn";

const TONES = ["bg-red-text", "bg-teal"];

/** Solo partners. Las demás tiendas aparecen al comparar precios, no aquí. */
export const PartnerCards = ({ stores }: { stores: Store[] }) => (
  <section>
    <SectionTitle>Nuestros partners</SectionTitle>
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {stores.filter((s) => s.isPartner).map((s, i) => {
        const workshop = s.kind === "taller";
        return (
          <li key={s.id}><Link href={workshop ? "/tienda?tab=servicios#taller" : `/tienda?tienda=${s.id}`} className={cn("flex h-full flex-col items-center gap-1.5 rounded-xl border-2 border-black p-2 text-center font-bold leading-tight text-white shadow-hard-sm", TONES[i % TONES.length])}>
            <span className="grid w-full place-items-center rounded-lg bg-white p-1"><PartnerLogo storeId={s.id} name="" className="h-14 w-full" /></span>
            <span className="flex flex-1 items-center">{s.name}</span>
            <span className="flex items-center gap-1 text-yellow">{workshop ? "Agendar" : "Ver tienda"}<ArrowRight aria-hidden className="size-4" /></span>
          </Link></li>
        );
      })}
      <li className="col-span-2 sm:col-span-1"><Link href="/sumate?tipo=colaboracion" className="flex h-full min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-black p-2 text-center font-bold leading-tight transition-colors duration-300 hover:bg-yellow/20 sm:flex-col">
        <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-black bg-yellow"><Plus aria-hidden className="size-5" /></span>Incluir colaboración
      </Link></li>
    </ul>
  </section>
);
