"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, Plus } from "lucide-react";
import { FullLogo } from "@/components/brand/logo";
import { CarArt, Icon, type IconName } from "@/components/brand/art";
import { PartnerLogo } from "@/components/brand/partner-logo";
import { Button } from "@/components/ui/button";
import { CompatBadge, SectionTitle } from "@/components/ui/bits";
import { Switch } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import { bestSaving, buildCatalog } from "@/features/store/catalog";
import { OfferCard } from "@/features/store/offer-card";
import { BrandCarousel } from "./brand-carousel";
import { SearchBar } from "@/features/store/search-bar";
import { CATEGORIES } from "@/mock/seed";
import { cn } from "@/utils/cn";
import { formatCLP } from "@/utils/money";
import { formatPlate } from "@/utils/plate";

const SERVICES: { icon: IconName; name: string; tone: string; href: string }[] = [
  { icon: "taller", name: "Taller", tone: "bg-teal text-white", href: "/tienda?tab=servicios#taller" },
  { icon: "limpieza", name: "Limpieza", tone: "bg-yellow", href: "/tienda?tab=servicios#limpieza" },
  { icon: "grua", name: "Grúa", tone: "bg-red-text text-white", href: "/emergencia" },
];
const tile = "enamel flex flex-col items-center justify-center gap-2 rounded-2xl px-1 py-4 text-center font-bold leading-tight transition-transform active:translate-y-1";
const more = "flex min-h-12 items-center gap-1 font-bold";

export function Home() {
  const { vehicle, parts, offers, stores } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mine, setMine] = useState(true);
  const catalog = buildCatalog(vehicle, parts, offers, stores);
  const compatible = catalog.filter((e) => e.status === "COMPATIBLE");
  const deal = vehicle && bestSaving(catalog);
  const search = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (vehicle && !mine) params.set("auto", "no");
    router.push(`/tienda${params.size ? `?${params}` : ""}`);
  };

  return (
    <div className="grid gap-9">
      <section className="sunburst -mx-4 -mt-6 border-b-[3px] border-black px-4 pb-6 pt-5 lg:mx-0 lg:mt-0 lg:rounded-3xl lg:border-[3px] lg:p-8 lg:shadow-hard">
        <div className="flex items-center justify-between gap-3">
          <h1><span className="block text-[1.75rem] sm:text-5xl lg:text-6xl">Repuestos</span>{" "}<span className="mt-1 block font-script text-[2rem] leading-none text-red-text sm:text-5xl lg:text-6xl">al mejor precio</span></h1>
          <FullLogo className="w-36 shrink-0 sm:w-52 lg:w-72" />
        </div>
        <SearchBar value={query} onChange={setQuery} onSubmit={search} className="mt-4" />
        {vehicle ? (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-black bg-surface px-3 py-2">
            <CarArt color={vehicle.color} className="w-16 shrink-0" />
            <div className="flex-1"><Switch checked={mine} onChange={setMine} label={<>Solo mi {vehicle.nickname || `${vehicle.model} ${vehicle.year}`}<span className="block font-medium text-muted">{formatPlate(vehicle.plate)}</span></>} /></div>
          </div>
        ) : (
          <Button asChild variant="secondary" size="lg" className="mt-5 w-full"><Link href="/guardar-auto"><Plus aria-hidden />Guardar mi auto</Link></Button>
        )}
      </section>
      <div aria-hidden className="checkers -mx-4 -mt-9 -mb-3 border-b-[3px] border-black lg:hidden" />

      <BrandCarousel />

      <section>
        <SectionTitle>Servicios</SectionTitle>
        <ul className="grid grid-cols-3 gap-3">{SERVICES.map((s) => <li key={s.name}><Link href={s.href} className={cn(tile, s.tone, "h-full")}><span className="grid size-18 place-items-center rounded-full border-[3px] border-black bg-surface text-black"><Icon name={s.icon} className="size-12" /></span>{s.name}</Link></li>)}</ul>
      </section>

      {deal && (
        <section>
          <SectionTitle action={<Link href="/tienda" className={more}>Comparar más<ChevronRight aria-hidden className="size-5" /></Link>}>Comparador</SectionTitle>
          <Link href={`/tienda/${deal.entry.part.id}`} className="block rounded-2xl border-[3px] border-black bg-surface p-4 shadow-hard">
            <div className="flex items-center gap-3"><Icon name={deal.entry.part.category} className="size-12" /><h3 className="flex-1 text-xl">{deal.entry.part.name}</h3><CompatBadge status="COMPATIBLE" /></div>
            <ul className="mt-3 grid gap-2">
              {deal.offers.map((o, i) => (
                <li key={o.offer.id} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-2">
                  <span className="truncate font-bold">{o.store.name}</span>
                  <span className="h-6 border-2 border-black" style={{ width: `${(o.unitPrice / deal.offers.at(-1)!.unitPrice) * 100}%`, background: i ? "var(--ctm-line)" : "var(--ctm-green)" }} />
                  <span className={cn("price text-lg", i ? "text-muted" : "text-green-text")}>{formatCLP(o.unitPrice)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center justify-between rounded-xl bg-green/15 px-3 py-2 text-lg font-bold text-green-text">Ahorras {formatCLP(deal.saving)}<ArrowRight aria-hidden /></p>
          </Link>
        </section>
      )}

      <section>
        <SectionTitle>Categorías</SectionTitle>
        <ul className="grid grid-cols-4 gap-2 lg:grid-cols-8">
          {CATEGORIES.map((c) => <li key={c.id}><Link href={`/tienda?categoria=${c.id}`} className="flex h-full flex-col items-center gap-1.5 rounded-xl py-2 text-center text-[13px] font-bold leading-tight hover:bg-yellow/20"><Icon name={c.id} className="size-12" />{c.label}</Link></li>)}
        </ul>
      </section>

      {compatible.length > 0 && (
        <section>
          <SectionTitle action={<Link href="/tienda" className={more}>Ver todo<ChevronRight aria-hidden className="size-5" /></Link>}>Para tu {vehicle!.nickname || vehicle!.model}</SectionTitle>
          <ul tabIndex={0} aria-label="Repuestos, desliza para ver más" className="relative -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3">
            {compatible.slice(0, 8).map((e) => <li key={e.part.id} className="w-44 shrink-0 snap-start"><OfferCard entry={e} /></li>)}
          </ul>
        </section>
      )}

      <section>
        <SectionTitle>Nuestros partners</SectionTitle>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stores.filter((s) => s.isPartner).map((s) => (
            <li key={s.id}><Link href={s.kind === "taller" ? "/tienda?tab=servicios#taller" : `/tienda?tienda=${s.id}`} className="flex h-full flex-col items-center gap-2 rounded-2xl border-[3px] border-black bg-white p-3 text-center font-bold leading-tight shadow-hard">
              <PartnerLogo storeId={s.id} name="" className="h-28 w-full sm:h-36" />{s.name}
            </Link></li>
          ))}
          <li className="col-span-2 sm:col-span-1"><Link href="/sumate?tipo=colaboracion" className="flex h-full min-h-16 items-center justify-center gap-3 rounded-2xl border-[3px] border-dashed border-black p-3 text-center font-bold leading-tight transition-colors duration-300 hover:bg-yellow/20 sm:flex-col">
            <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-black bg-yellow"><Plus aria-hidden /></span>Incluir colaboración
          </Link></li>
        </ul>
      </section>

      <section>
        <SectionTitle>También comparamos</SectionTitle>
        <ul className="flex flex-wrap gap-2">
          {stores.filter((s) => !s.isPartner).map((s) => <li key={s.id}><Link href={`/tienda?tienda=${s.id}`} className="flex min-h-12 items-center rounded-xl border-2 border-black bg-surface px-4 font-bold">{s.name}</Link></li>)}
        </ul>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border-2 border-black bg-teal px-4 py-3 text-white">
        <h2 className="font-sans text-lg font-extrabold">¿Tienes un negocio de autos?</h2>
        <Button asChild className="text-black"><Link href="/sumate">Agrega tu servicio</Link></Button>
      </section>
    </div>
  );
}
