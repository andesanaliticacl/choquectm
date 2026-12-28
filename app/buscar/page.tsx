"use client";
import { useEffect, useRef, useState } from "react";
import { Car, Cog, Fan, Heart, Lightbulb, Plus, Thermometer, Wrench } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import Select from "@/components/Select";
import { COLABORADORES } from "@/config";
import { useApp } from "@/contexts/AppContext";
import { CompatBadge, DemoTag, Empty, Header } from "@/components/ui";
import { Trend } from "@/components/PriceHistory";
import { bajada } from "@/services/ofertas";
import { catalog } from "@/mock/seed";
import { evaluateCompat, grossPrice } from "@/services/compat";
import { clp, fecha, normalizar } from "@/utils/format";
import type { Vehicle } from "@/types";

const icons = { "Carrocería": Car, Luces: Lightbulb, Enfriamiento: Thermometer, "Dirección": Cog, "Mecánica": Wrench, Otros: Fan };
const chain = [["marca", "Marca"], ["modelo", "Modelo"], ["anio", "Año"], ["fase", "Versión/Fase"], ["motor", "Motor"]] as const;
const val = (v: Vehicle, k: (typeof chain)[number][0]) => (k === "fase" ? [v.version, v.fase].filter(Boolean).join(" · ") : String(v[k]));

const emptyFilters = { marca: "", zona: "", siguiendo: "", orden: "", tipo: "", tienda: "", estado: "", compat: "", min: "", max: "" };

export default function Buscar() {
  const { vehicles, vehicle, stores, offers, items, addPart, notify, busqueda: q, setBusqueda: setQ, recientes, recordar, filtroInicial, setFiltroInicial, history, seguidos, seguir } = useApp();
  const [sel, setSel] = useState<string[]>(() => (vehicle && !filtroInicial ? chain.map(([k]) => val(vehicle, k)) : []));
  const [mas, setMas] = useState(!!filtroInicial);
  const [ver, setVer] = useState(12);
  const [f, setF] = useState(() => ({ ...emptyFilters, ...filtroInicial }));
  // Los resultados usan lo último que se envió con "Buscar". Al llegar desde Inicio, el texto ya viene aplicado.
  const [applied, setApplied] = useState(() => ({ sel, q, f }));
  const miSel = vehicle ? chain.map(([k]) => val(vehicle, k)) : [];
  // Al cambiar de auto (barra superior) los filtros lo siguen.
  const autoPrevio = useRef(`${vehicle?.id}|${vehicle?.patente}`);
  useEffect(() => {
    const actual = `${vehicle?.id}|${vehicle?.patente}`;
    if (actual === autoPrevio.current) return;
    autoPrevio.current = actual;
    setSel(miSel); setApplied((a) => ({ ...a, sel: miSel }));
  }, [vehicle?.id, vehicle?.patente]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (filtroInicial) setFiltroInicial(null); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const buscar = (texto = q, auto = sel) => { setQ(texto); setSel(auto); setVer(12); setApplied({ sel: auto, q: texto, f }); recordar(texto); };
  const aplicar = (cambio: Partial<typeof emptyFilters>) => { setF((x) => ({ ...x, ...cambio })); setApplied((a) => ({ ...a, f: { ...a.f, ...cambio } })); setVer(12); };
  const esMiAuto = JSON.stringify(applied.sel) === JSON.stringify(miSel);
  if (!vehicle) return <Empty text="Guarda tu nave para buscar repuestos." href="/garage" cta="Ir a Mi Garage" />;

  // Cada filtro es independiente: cualquiera puede quedar vacío.
  const matching = (skip = -1, chosen = sel) => vehicles.filter((v) => chain.every(([k], i) => i === skip || !chosen[i] || val(v, k) === chosen[i]));
  const found = matching(-1, applied.sel);
  const target = found.find((v) => v.id === vehicle.id) ?? found[0] ?? vehicle;
  const tokens = normalizar(applied.q).split(/\s+/).filter(Boolean);

  const results = catalog.flatMap((p) => {
    const hay = normalizar(`${p.nombre} ${p.aliases} ${target.marca} ${target.modelo} ${target.anio} ${target.motor}`);
    if (!tokens.every((t) => hay.includes(t))) return [];
    if (applied.f.zona && p.zona !== applied.f.zona) return [];
    if (applied.f.siguiendo && !seguidos.includes(p.id)) return [];
    const all = offers.filter((o) => o.partId === p.id && (!applied.f.tienda || o.storeId === applied.f.tienda) && (!applied.f.tipo || o.kind === applied.f.tipo) && (!applied.f.marca || o.fits?.marca === applied.f.marca))
      .map((o) => ({ o, price: grossPrice(o), compat: evaluateCompat(o, target, p.zona) }))
      .filter((x) => (!applied.f.min || x.price >= Number(applied.f.min)) && (!applied.f.max || x.price <= Number(applied.f.max)) && (!applied.f.compat || x.compat.estado === applied.f.compat))
      .sort((a, b) => Number(a.compat.estado !== "verde") - Number(b.compat.estado !== "verde") || a.price - b.price);
    const best = all[0];
    if (!best && (applied.f.marca || applied.f.tienda || applied.f.tipo || applied.f.min || applied.f.max || applied.f.compat)) return [];
    const estado = !best ? "Sin cotización" : best.compat.estado === "verde" ? "Cotizado" : best.compat.estado === "rojo" ? "Precio de referencia" : "Por verificar";
    if (applied.f.estado && applied.f.estado !== estado) return [];
    return [{ p, best, estado, all }];
  });

  const orden = { Cotizado: 0, "Por verificar": 1, "Sin cotización": 2, "Precio de referencia": 3 } as Record<string, number>;
  const desde = (r: (typeof results)[number]) => Math.min(...r.all.map((x) => x.price), Infinity);
  const rebaja = (r: (typeof results)[number]) => Math.max(0, ...r.all.map((x) => bajada(history, r.p.id, x.o.storeId)?.pct ?? 0));
  results.sort((x, y) => (applied.f.orden === "precio" ? desde(x) - desde(y) : applied.f.orden === "bajada" ? rebaja(y) - rebaja(x) : orden[x.estado] - orden[y.estado]));
  const pending = JSON.stringify({ sel, q, f }) !== JSON.stringify(applied);

  const select = (key: keyof typeof f, label: string, options: [string, string][]) => (
    <Select label={label} value={f[key]} options={[["", "Todos"], ...options]} onChange={(v) => setF({ ...f, [key]: v })} />
  );

  return (
    <div>
      <Header title="Buscar repuestos" sub="No es un catálogo comercial real."><DemoTag /></Header>
      <form className="card mb-3 space-y-3" onSubmit={(e) => { e.preventDefault(); buscar(); }}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Para qué auto buscas">
          <button type="button" aria-pressed={esMiAuto} className={esMiAuto ? "btn-dark" : "btn-soft"} onClick={() => buscar(q, miSel)}>🚗 Mi {vehicle.modelo} {vehicle.anio}</button>
          <button type="button" aria-pressed={applied.sel.every((x) => !x)} className={applied.sel.every((x) => !x) ? "btn-dark" : "btn-soft"} onClick={() => buscar(q, [])}>Cualquier auto</button>
        </div>
        {recientes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 text-xs"><span className="font-bold text-petroleo-600">Ya buscaste para tu {vehicle.modelo}:</span>
            {recientes.slice(0, 5).map((r) => <button type="button" key={r} className="rounded-full bg-petroleo-50 px-3 py-1 font-bold" onClick={() => buscar(r, miSel)}>{r}</button>)}
          </div>
        )}
        <SearchInput placeholder="Ej: Capó Symbol 2018, Radiador K7M, Óptico delantero izquierdo" value={q} onChange={setQ} />
        {mas && <>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          {chain.map(([k, label], i) => (
            <Select key={k} label={label} value={sel[i] ?? ""} options={[["", "Todos"], ...[...new Set(matching(i).map((v) => val(v, k)).filter(Boolean))].map((o): [string, string] => [o, o])]}
              onChange={(value) => setSel(chain.map((_, j) => (j === i ? value : sel[j] ?? "")))} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {select("marca", "Marca del repuesto", [...new Set(offers.map((o) => o.fits?.marca).filter(Boolean))].map((x) => [x!, x!]))}
          {select("zona", "Categoría", Object.keys(icons).map((x) => [x, x]))}
          {select("tipo", "Tipo", [["original", "Original"], ["alternativo", "Alternativo"], ["desconocido", "No informado"]])}
          {select("tienda", "Colaborador / tienda", stores.map((s) => [s.id, s.nombre]))}
          {select("estado", "Disponibilidad", ["Cotizado", "Por verificar", "Precio de referencia", "Sin cotización"].map((x) => [x, x]))}
          {select("compat", "Compatibilidad", [["verde", "Compatible"], ["amarillo", "Por verificar"], ["rojo", "Incompatible"]])}
          {(["min", "max"] as const).map((k) => <label key={k}><span className="label">Precio {k === "min" ? "desde" : "hasta"}</span><input type="number" className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
        </div>
        </>}
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-primary">Buscar</button>
          <button type="button" className="btn-soft" aria-expanded={mas} onClick={() => setMas(!mas)}>{mas ? "Menos filtros" : "Más filtros"}</button>
          <button type="button" className="btn-soft" onClick={() => { setSel([]); setQ(""); setF(emptyFilters); setApplied({ sel: [], q: "", f: emptyFilters }); }}>Limpiar filtros</button>
          {pending && <span className="text-xs font-bold text-ambar-700">Aprieta “Buscar” para aplicar los cambios.</span>}
        </div>
      </form>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold">
        <span>{results.length} resultado(s){applied.q && ` para “${applied.q}”`}</span>
        {(["marca", "tienda", "zona"] as const).map((k) => applied.f[k] && (
          <button type="button" key={k} className="rounded-full bg-ambar-400 px-3 py-1 text-xs text-neutral-900" aria-label={`Quitar filtro ${k}`} onClick={() => aplicar({ [k]: "" })}>{k === "tienda" ? stores.find((s) => s.id === applied.f.tienda)?.nombre : applied.f[k]} ✕</button>
        ))}
        <span className="ml-auto flex flex-wrap gap-1 text-xs" role="group" aria-label="Ordenar y seguidos">
          {[["", "Para mi auto"], ["precio", "Menor precio"], ["bajada", "Mayor bajada"]].map(([v, l]) => <button type="button" key={l} aria-pressed={applied.f.orden === v} className={`rounded-full px-3 py-1 ${applied.f.orden === v ? "bg-petroleo-800 text-white" : "bg-white"}`} onClick={() => aplicar({ orden: v })}>{l}</button>)}
          <button type="button" aria-pressed={!!applied.f.siguiendo} className={`rounded-full px-3 py-1 ${applied.f.siguiendo ? "bg-petroleo-800 text-white" : "bg-white"}`} onClick={() => aplicar({ siguiendo: applied.f.siguiendo ? "" : "si" })}>♥ Siguiendo ({seguidos.length})</button>
        </span>
      </div>

      {!results.length && (() => {
        const c = COLABORADORES.find((x) => x.id === applied.f.tienda);
        if (!c || offers.some((o) => o.storeId === c.id)) return <Empty text="Esta todavía no aparece. ¡Sigamos buscando!" />;
        return (
          <div className="card text-center">
            <p className="font-extrabold">{c.nombre} todavía no publica sus precios aquí.</p>
            <p className="mb-3 text-sm text-petroleo-600">Mientras tanto, pregúntale directo por el repuesto.</p>
            <a className="btn-primary" target="_blank" rel="noreferrer" href={`https://wa.me/${c.ventas[0].replace(/\D/g, "")}?text=${encodeURIComponent(`Hola ${c.nombre}, busco ${applied.q || "un repuesto"} para mi ${vehicle.marca} ${vehicle.modelo} ${vehicle.anio}.`)}`}>Consultar por WhatsApp</a>
          </div>
        );
      })()}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.slice(0, ver).map(({ p, best, estado, all }) => {
          const Icon = icons[p.zona];
          const added = items.some((i) => i.partId === p.id);
          return (
            <div key={p.id} className="card flex flex-col gap-1">
              <div className="flex items-start justify-between">
                <Icon className="text-ambar-500" />
                <button type="button" aria-pressed={seguidos.includes(p.id)} aria-label={`Seguir ${p.nombre}`} className="-m-2 p-2" onClick={() => seguir(p.id)}><Heart size={20} className={seguidos.includes(p.id) ? "fill-red-500 text-red-500" : "text-slate-400"} /></button>
              </div>
              <p className="font-extrabold">{p.nombre}</p>
              {all.length > 0 && <p className="text-sm">Desde <b className="text-2xl">{clp(Math.min(...all.map((x) => x.price)))}</b> <span className="text-xs text-petroleo-600">en {all.length} {all.length === 1 ? "tienda" : "tiendas"}</span></p>}
              <p className="text-xs font-bold text-petroleo-600">{estado}</p>
              {best ? <>
                <ul aria-label="Precio por tienda">
                  {all.map(({ o, price, compat }) => {
                    return (
                      <li key={o.storeId} className="border-t border-petroleo-50 py-2">
                        <div className="flex items-baseline justify-between gap-2"><b className="text-sm">{stores.find((s) => s.id === o.storeId)!.nombre}</b><span className={`text-xl font-extrabold ${compat.estado === "rojo" ? "text-slate-500" : ""}`}>{clp(price)}</span></div>
                        <p className="text-xs text-petroleo-600">{o.origin === "colaborador" ? `Precio visto en su web el ${fecha(o.quotedAt)}` : o.code || "Sin código"}</p>
                        {o.agotado && <p className="text-xs font-extrabold text-alerta-600">Agotado</p>}
                        {compat.estado === "rojo"
                          ? <p className="text-xs font-bold text-ambar-700">{compat.motivo} No confirmado para tu auto.</p>
                          : <><CompatBadge estado={compat.estado} />{compat.estado !== "verde" && <p className="text-xs">{compat.motivo}</p>}</>}
                        {(() => { const d = bajada(history, p.id, o.storeId); return d && <p className="w-max rounded-full bg-green-100 px-2 text-xs font-extrabold text-green-800">↓ {d.pct}% · antes {clp(d.antes)}</p>; })()}
                        <div><Trend partId={p.id} storeId={o.storeId} /></div>
                        {(() => { const c = COLABORADORES.find((x) => x.id === o.storeId); return c && <a className="text-xs font-extrabold underline" target="_blank" rel="noreferrer" href={`https://wa.me/${c.ventas[0].replace(/\D/g, "")}?text=${encodeURIComponent(`Hola ${c.nombre}, me interesa: ${p.nombre}. ¿Lo tienen?`)}`}>{o.agotado ? "Preguntar cuándo llega" : "Pedir por WhatsApp"}</a>; })()}
                      </li>
                    );
                  })}
                </ul>
              </> : <p className="text-sm text-slate-500">Ninguna tienda ha publicado precio todavía.</p>}
              <button className="btn-soft mt-auto" disabled={added || target.id !== vehicle.id} onClick={() => { addPart(p.id); notify(`${p.nombre} agregado a tu lista.`); }}>
                {added ? "En tu lista" : <><Plus size={15} />Agregar a mi lista</>}
              </button>
            </div>
          );
        })}
      </div>
      {results.length > ver && <button type="button" className="btn-soft mt-3 w-full" onClick={() => setVer(ver + 12)}>Ver más ({results.length - ver} restantes)</button>}
    </div>
  );
}
