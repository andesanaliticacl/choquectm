"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, Plus, Siren, SlidersHorizontal, X } from "lucide-react";
import { CarArt, Icon, type IconName } from "@/components/brand/art";
import { CAR_BRANDS } from "@/components/brand/car-brands";
import { PartnerLogo } from "@/components/brand/partner-logo";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, DemoBadge, Notice, PartnerBadge } from "@/components/ui/bits";
import { Segmented, Select, Switch } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import { ACCESSORIES, CAR_CATALOG, CATEGORIES } from "@/mock/seed";
import { vehicleLine, whatsappUrl } from "@/services/messages";
import type { CategoryId, Vehicle } from "@/types";
import { cn } from "@/utils/cn";
import { buildCatalog, countByMake, matches, type CatalogEntry } from "./catalog";
import { OfferCard } from "./offer-card";
import { SearchBar } from "./search-bar";

export type StoreTab = "repuestos" | "servicios" | "accesorios";
export interface StoreParams { tab?: string; q?: string; marca?: string; categoria?: string; tienda?: string; auto?: string }

const RANK = { COMPATIBLE: 0, VERIFY: 1, INCOMPATIBLE: 3 };
const SORT = {
  mejor: (a: CatalogEntry, b: CatalogEntry) => (a.status ? RANK[a.status] : 2) - (b.status ? RANK[b.status] : 2),
  menor: (a: CatalogEntry, b: CatalogEntry) => (a.featured?.unitPrice ?? Infinity) - (b.featured?.unitPrice ?? Infinity),
  mayor: (a: CatalogEntry, b: CatalogEntry) => (b.featured?.unitPrice ?? -1) - (a.featured?.unitPrice ?? -1),
};

function PartsTab({ params }: { params: StoreParams }) {
  const app = useApp();
  const { vehicle, parts, stores } = app;
  const [query, setQuery] = useState(params.q ?? "");
  const [category, setCategory] = useState(CATEGORIES.find((c) => c.id === params.categoria)?.id);
  const [mine, setMine] = useState(!!vehicle && !params.marca && params.auto !== "no");
  const [car, setCar] = useState({ make: CAR_BRANDS.some((b) => b.name === params.marca) ? params.marca! : "", model: "", year: "" });
  const [store, setStore] = useState(stores.some((s) => s.id === params.tienda) ? params.tienda! : "");
  const [priced, setPriced] = useState(!!params.tienda || (!!params.marca && countByMake(app.offers, params.marca) > 0));
  const [sort, setSort] = useState<keyof typeof SORT>("mejor");
  const [open, setOpen] = useState(false);

  const versions = CAR_CATALOG[car.make]?.[car.model] ?? [];
  const years = [...new Set(versions.flatMap((v) => Array.from({ length: v.to - v.from + 1 }, (_, i) => v.from + i)))].sort((a, b) => b - a);
  const fits = versions.filter((v) => Number(car.year) >= v.from && Number(car.year) <= v.to);
  // Con marca, modelo y año se puede evaluar; la fase solo si ese año tiene una sola.
  const manual: Vehicle | undefined = car.year
    ? { id: "filtro", plate: "", make: car.make, model: car.model, year: Number(car.year), phase: fits.length === 1 ? fits[0]!.phase : undefined, color: "#B8BEC6", workshop: "" }
    : undefined;
  const target = mine ? vehicle : manual;
  const offers = app.offers.filter((o) => (!store || o.storeId === store)
    && (mine || ((!car.make || o.fitment.make === car.make) && (!car.model || o.fitment.model === car.model) && !o.fitment.confirmedVehicleId)));

  const found = buildCatalog(target, parts, offers, stores)
    .map((e) => (target ? e : { ...e, status: undefined, reason: undefined }))
    .filter((e) => (!category || e.part.category === category) && matches(e.part, query) && (!priced || e.featured)
      && (mine || !car.make || !e.part.fitment?.make || e.part.fitment.make === car.make));
  const shown = found.filter((e) => e.status !== "INCOMPATIBLE").sort(SORT[sort]);
  const hidden = found.length - shown.length;
  const [showHidden, setShowHidden] = useState(false);
  const list = showHidden ? [...shown, ...found.filter((e) => e.status === "INCOMPATIBLE")] : shown;
  const active = [store, priced, sort !== "mejor"].filter(Boolean).length;
  const clear = () => { setQuery(""); setCategory(undefined); setStore(""); setPriced(false); setSort("mejor"); };

  return (
    <div className="grid gap-5">
      <SearchBar value={query} onChange={setQuery} />

      <Card className="grid gap-3 p-3 sm:p-4">
        {vehicle ? (
          <div className="flex items-center gap-3">
            <CarArt color={vehicle.color} className={cn("w-16 shrink-0", !mine && "opacity-40 grayscale")} />
            <div className="flex-1"><Switch checked={mine} onChange={setMine} label={`Solo mi ${vehicle.nickname || `${vehicle.model} ${vehicle.year}`}`} /></div>
          </div>
        ) : <Button asChild variant="secondary"><Link href="/guardar-auto"><Plus aria-hidden />Guardar mi auto</Link></Button>}
        {!mine && (
          <div className="grid grid-cols-3 gap-2">
            <Select label="Marca" value={car.make} onChange={(e) => setCar({ make: e.target.value, model: "", year: "" })}><option value="">Todas</option>{CAR_BRANDS.map((b) => <option key={b.name}>{b.name}</option>)}</Select>
            <Select label="Modelo" disabled={!CAR_CATALOG[car.make]} value={car.model} onChange={(e) => setCar({ ...car, model: e.target.value, year: "" })}><option value="">Todos</option>{Object.keys(CAR_CATALOG[car.make] ?? {}).map((m) => <option key={m}>{m}</option>)}</Select>
            <Select label="Año" disabled={!car.model} value={car.year} onChange={(e) => setCar({ ...car, year: e.target.value })}><option value="">Todos</option>{years.map((y) => <option key={y}>{y}</option>)}</Select>
          </div>
        )}
        <button type="button" aria-expanded={open} aria-controls="filtros" onClick={() => setOpen(!open)} className="flex min-h-12 items-center gap-2 font-bold"><SlidersHorizontal aria-hidden className="size-5" />Más filtros{active > 0 && <span className="grid size-6 place-items-center rounded-full bg-black text-sm text-white">{active}</span>}</button>
        {open && (
          <div id="filtros" className="grid gap-3 sm:grid-cols-3 sm:items-end">
            <Select label="Tienda" value={store} onChange={(e) => setStore(e.target.value)}><option value="">Todas</option>{stores.filter((s) => s.kind !== "taller").map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            <Select label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORT)}><option value="mejor">Los que calzan primero</option><option value="menor">Menor precio</option><option value="mayor">Mayor precio</option></Select>
            <Switch label="Solo con precio" checked={priced} onChange={setPriced} />
          </div>
        )}
      </Card>

      <div role="group" aria-label="Categorías" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {CATEGORIES.map((c: { id: CategoryId; label: string }) => (
          <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(category === c.id ? undefined : c.id)}
            className={cn("flex min-h-12 shrink-0 items-center gap-2 rounded-xl border-2 px-3 font-bold", category === c.id ? "border-black bg-yellow" : "border-line bg-surface hover:border-black")}>
            <Icon name={c.id} className="size-7" />{c.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="font-bold">{list.length} {list.length === 1 ? "repuesto" : "repuestos"}</p>
        {hidden > 0 && <Button variant="ghost" className="px-1" onClick={() => setShowHidden(!showHidden)}>{showHidden ? "Ocultar" : "Ver"} {hidden} que no {hidden === 1 ? "calza" : "calzan"}</Button>}
      </div>
      {list.length ? <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{list.map((e) => <li key={e.part.id}><OfferCard entry={e} otherCar={!mine} /></li>)}</ul>
        : <EmptyState title="Esta todavía no aparece."><Button variant="secondary" onClick={clear}><X aria-hidden />Limpiar filtros</Button></EmptyState>}
    </div>
  );
}

function ServicesTab() {
  const { vehicle, stores } = useApp();
  const [sent, setSent] = useState<string[]>([]);
  useEffect(() => { if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "center" }); }, []);
  const car = vehicle ? ` Es un ${vehicleLine(vehicle)}.` : "";
  const partner = stores.find((s) => s.kind === "taller");
  const services: { id: string; icon: IconName; name: string; who: string; partner: boolean; phone?: string; includes: string; text: string }[] = [
    { id: "taller", icon: "taller", name: "Taller", who: partner?.name ?? "Por confirmar", partner: true, phone: partner?.whatsapp, includes: "Revisión, instalación y mantención", text: `Hola, quiero agendar una hora en el taller.${car} ¿Qué días tienen disponibles?` },
    { id: "limpieza", icon: "limpieza", name: "Limpieza", who: "Partner por confirmar", partner: false, includes: "Por fuera y por dentro", text: `Hola, quiero cotizar y agendar un lavado.${car}` },
  ];
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {services.map((s) => (
        <li key={s.id} id={s.id}><Card className="flex h-full flex-col gap-3">
          <div className="flex items-center gap-4">{s.partner && partner ? <PartnerLogo storeId={partner.id} name="" className="size-20" /> : <Icon name={s.icon} className="size-16" />}<div><h2 className="text-2xl">{s.name}</h2><p className="font-semibold text-muted">{s.who}</p></div></div>
          {s.partner && <div><PartnerBadge /></div>}
          <p>{s.includes}</p>
          <div aria-live="polite" className="empty:hidden">{sent.includes(s.id) && <Notice tone="sky"><p className="font-bold">Solicitud enviada por WhatsApp</p><p>Falta que te confirmen.</p></Notice>}</div>
          <Button asChild className="mt-auto"><a href={whatsappUrl(s.text, s.phone)} target="_blank" rel="noreferrer" onClick={() => setSent((x) => [...x, s.id])}><MessageCircle aria-hidden />Cotizar por WhatsApp</a></Button>
          {!s.phone && <p className="text-muted">Número por confirmar: tú eliges el contacto.</p>}
        </Card></li>
      ))}
      <li><Card className="flex h-full flex-col gap-3">
        <div className="flex items-center gap-4"><Icon name="grua" className="size-16" /><div><h2 className="text-2xl">Grúa</h2><p className="font-semibold text-muted">Partner por confirmar</p></div></div>
        <p>Traslado a tu taller o a tu casa</p>
        <Button asChild className="mt-auto"><Link href="/emergencia"><Siren aria-hidden />Quedé en pana</Link></Button>
      </Card></li>
    </ul>
  );
}

const AccessoriesTab = () => (
  <div className="grid gap-4">
    <div><DemoBadge>Próximamente</DemoBadge></div>
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {ACCESSORIES.map((a) => <li key={a.id}><Card className="h-full"><h2 className="text-lg">{a.name}</h2><p className="mt-1 text-muted">{a.universal ? "Para cualquier auto" : "Según tu modelo"}</p></Card></li>)}
    </ul>
  </div>
);

export function StorePage({ params }: { params: StoreParams }) {
  const [tab, setTab] = useState<StoreTab>(params.tab === "servicios" || params.tab === "accesorios" ? params.tab : "repuestos");
  return (
    <div className="grid gap-5">
      <h1 className="sr-only">Buscar</h1>
      <Segmented label="Sección" hideLabel value={tab} onChange={setTab} options={[{ value: "repuestos", label: "Repuestos" }, { value: "servicios", label: "Servicios" }, { value: "accesorios", label: "Accesorios" }]} />
      {tab === "repuestos" ? <PartsTab params={params} /> : tab === "servicios" ? <ServicesTab /> : <AccessoriesTab />}
    </div>
  );
}
