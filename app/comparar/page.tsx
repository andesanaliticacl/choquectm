"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CircleCheck, Plus, Scale, Trophy, X } from "lucide-react";
import ProductImage from "@/components/ProductImage";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { autoDe, buscarRepuestos, FILTROS } from "@/services/buscar";
import { ENVASADOS, hacerBalance, leerFicha, MAX_COMPARAR, prepararComparacion, type Comparado, type Prioridad } from "@/services/comparar";
import { clp, fecha } from "@/utils/format";

const PRIORIDADES: [Prioridad, string][] = [["equilibrio", "Equilibrio"], ["precio", "Menor precio"], ["original", "Que sea original"]];
const CALCE = { verde: ["Compatible", "text-ahorro-600"], amarillo: ["Por verificar", "text-ambar-700"], rojo: ["No le sirve", "text-alerta-600"] } as const;
const TRES = "grid grid-cols-3 gap-2 sm:gap-4 lg:pl-44";
const mayus = (s: string) => s && s[0].toUpperCase() + s.slice(1);

export default function CompararProductos() {
  const { comparados, comparar, vaciarComparacion, offers, stores, vehicle, items, addPart, notify, setCreator } = useApp();
  const [prioridad, setPrioridad] = useState<Prioridad>("equilibrio");
  const [soloDistinto, setSoloDistinto] = useState(false);
  const [eligiendo, setEligiendo] = useState(false);
  const xs = prepararComparacion(comparados, catalog, offers, vehicle);
  const b = hacerBalance(xs, prioridad, !!vehicle);
  const numero = (id: string) => xs.findIndex((x) => x.p.id === id) + 1;
  const ganador = xs.find((x) => x.p.id === b?.ganador);
  const tienda = (x: Comparado) => stores.find((s) => s.id === x.mejor?.o.storeId)?.nombre ?? "";
  const porUnidad = xs.length > 0 && xs.every((x) => x.porUnidad && x.cantidad!.unidad === xs[0].cantidad!.unidad);
  const barras = b && xs.filter((x) => x.mejor).map((x) => ({ x, valor: porUnidad ? x.porUnidad! : x.mejor!.price }));
  const tope = Math.max(1, ...(barras || []).map((r) => r.valor));

  // texto: sirve para saber si la fila es igual en todos
  const fila = (nombre: string, texto: (x: Comparado) => string, ver?: (x: Comparado) => ReactNode) => ({ nombre, textos: xs.map(texto), celdas: xs.map(ver ?? texto) });
  const filas = [
    fila("Precio", (x) => (x.mejor ? clp(x.mejor.price) : "Sin precio"), (x) => (x.mejor ? <b className="text-lg sm:text-2xl">{clp(x.mejor.price)}</b> : "Sin precio")),
    fila("Precio por litro o kilo", (x) => (x.porUnidad ? `${clp(x.porUnidad)} por ${x.cantidad!.unidad}` : "")),
    fila("Precio anterior", (x) => (x.mejor?.o.antes ? clp(x.mejor.o.antes) : "")),
    fila("Disponible", (x) => (!x.mejor ? "" : x.mejor.o.agotado ? "Agotado" : x.mejor.o.origin === "demo" ? "Ejemplo" : "Sí"), (x) => (x.mejor?.o.agotado ? <b className="text-alerta-600">Agotado</b> : !x.mejor ? "—" : x.mejor.o.origin === "demo" ? "Ejemplo" : <b className="text-ahorro-600">Sí</b>)),
    ...(vehicle ? [fila(`¿Le sirve a tu ${vehicle.modelo}?`, (x) => x.mejor?.compat?.estado ?? "", (x) => { const c = x.mejor?.compat && CALCE[x.mejor.compat.estado]; return c ? <b className={c[1]}>{c[0]}</b> : "—"; })] : []),
    fila("Para qué auto", (x) => (x.mejor ? autoDe(x.mejor.o) || "Varios autos" : "")),
    fila("Tipo", (x) => ({ original: "Original", alternativo: "Alternativo", desconocido: "No lo dice" })[x.mejor?.o.kind ?? "desconocido"]),
    fila("Qué es", (x) => mayus(x.tipo)),
    fila("Especificación", (x) => x.especificacion),
    fila("Posición", (x) => mayus([x.lado, x.eje].filter(Boolean).join(", "))),
    fila("Trae", (x) => x.cantidad?.texto ?? (ENVASADOS.test(x.tipo) ? "No lo dice" : "")),
    fila("Tienda", tienda),
    fila("Precio visto el", (x) => (x.mejor ? fecha(x.mejor.o.quotedAt) : "")),
  ].filter((f) => f.textos.some(Boolean) && (!soloDistinto || xs.length < 2 || new Set(f.textos).size > 1));

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">Comparar productos</h1><p className="mt-1 text-petroleo-600">Elige hasta {MAX_COMPARAR} y te mostramos cuál conviene.</p></div>
        {xs.length > 0 && <button type="button" className="btn-soft" onClick={vaciarComparacion}>Empezar de nuevo</button>}
      </div>

      <div className={TRES}>
        {Array.from({ length: MAX_COMPARAR }, (_, i) => {
          const x = xs[i];
          if (!x) return (
            <button key={`vacio-${i}`} type="button" onClick={() => setEligiendo(true)} className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-petroleo-600 p-2 text-center font-semibold hover:border-ambar-500 sm:min-h-64">
              <span className="grid size-12 place-items-center rounded-full bg-ambar-400 text-neutral-900"><Plus size={28} aria-hidden="true" /></span>Agregar producto
            </button>
          );
          const gana = ganador === x;
          return (
            <article key={x.p.id} className={`relative flex min-w-0 flex-col overflow-hidden rounded-lg border-2 bg-carta ${gana ? "border-ambar-500" : "border-transparent"}`}>
              <div className="relative bg-white p-2 pt-12 sm:p-5 sm:pt-12">
                <span className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-neutral-900 font-bold text-white">{i + 1}</span>
                <button type="button" aria-label={`Quitar ${x.p.nombre}`} className="absolute right-0 top-0 grid size-12 place-items-center text-neutral-700" onClick={() => comparar(x.p.id)}><X size={22} /></button>
                <ProductImage id={x.p.id} nombre={x.p.nombre} className="mx-auto h-20 w-full sm:h-36" />
              </div>
              {gana && <p className="flex items-center justify-center gap-1 bg-ambar-400 px-1 py-1 text-center font-bold text-neutral-900"><Trophy size={18} className="hidden sm:block" aria-hidden="true" />Conviene</p>}
              <div className="flex flex-1 flex-col p-2 sm:p-3">
                <h2 className="line-clamp-5 font-bold leading-snug [overflow-wrap:anywhere] sm:text-lg">{x.p.nombre}</h2>
                <div className="mt-auto pt-2"><Link href={`/repuesto/${x.p.id}`} aria-label={`Ver ${x.p.nombre}`} className="btn-soft w-full !px-1">Ver<span className="hidden sm:inline">producto</span></Link></div>
              </div>
            </article>
          );
        })}
      </div>

      {xs.length === 1 && <p className="card mt-5 text-center text-lg font-semibold">Agrega otro producto para ver el balance.</p>}

      {b && (
        <section aria-labelledby="balance" className="mt-8">
          <h2 id="balance" className="h2 mb-3">Balance</h2>
          {b.comparables && <div role="group" aria-label="Qué te importa más" className="mb-3">
            <p className="label">¿Qué te importa más?</p>
            <div className="flex flex-wrap gap-2">{PRIORIDADES.map(([v, l]) => <button key={v} type="button" aria-pressed={prioridad === v} onClick={() => setPrioridad(v)} className={prioridad === v ? "btn-primary" : "btn-soft"}>{l}</button>)}</div>
          </div>}
          <div aria-live="polite" className={`rounded-lg border-2 bg-carta p-4 sm:p-5 ${ganador ? "border-ambar-500" : "border-petroleo-100"}`}>
            <p className="flex items-center gap-2 text-2xl font-bold">{ganador ? <Trophy className="shrink-0 text-ambar-500" aria-hidden="true" /> : <Scale className="shrink-0" aria-hidden="true" />}{ganador ? `Te conviene el ${numero(ganador.p.id)}` : b.titulo}</p>
            {ganador && <p className="mt-1 text-lg font-semibold">{ganador.p.nombre}</p>}
            <p className="mt-1">{b.detalle}</p>
            <div className="mt-4 flex flex-col gap-2 empty:hidden sm:flex-row">
              {ganador && <Link href={`/repuesto/${ganador.p.id}`} className="btn-primary">Ver dónde comprarlo</Link>}
              {ganador && vehicle && (items.some((i) => i.partId === ganador.p.id)
                ? <Link href="/lista" className="btn-soft">Ya está en tu lista</Link>
                : <button type="button" className="btn-soft" onClick={() => { addPart(ganador.p.id); notify("Agregado a tu lista."); }}>Agregar a mi lista</button>)}
              {!vehicle && b.titulo === "Depende de tu auto" && <button type="button" className="btn-soft" onClick={() => setCreator("nuevo")}>Agregar mi auto</button>}
            </div>
          </div>

          {barras && barras.length > 1 && (
            <div className="card mt-4">
              <h3 className="text-lg font-bold">{porUnidad ? `Precio por ${xs[0].cantidad!.unidad}` : "Precio"}</h3>
              <ul className="mt-2 space-y-3">
                {barras.map(({ x, valor }) => (
                  <li key={x.p.id} className="grid grid-cols-[2rem_1fr_auto] items-center gap-2">
                    <span className="font-bold" title={x.p.nombre}>{numero(x.p.id)}<span className="sr-only">: {x.p.nombre}</span></span>
                    <span aria-hidden="true" className="h-4"><span className="block h-full rounded-r bg-ambar-500 transition-[width]" style={{ width: `${(valor / tope) * 100}%` }} /></span>
                    <span className="min-w-20 text-right font-bold">{clp(valor)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 grid gap-3 md:grid-cols-3 sm:gap-4">
            {xs.map((x, i) => (
              <div key={x.p.id} className="card">
                <h3 className="flex gap-2 font-bold"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-petroleo-900 text-fondo">{i + 1}</span>{x.p.nombre}</h3>
                <ul className="mt-2 space-y-1">
                  {b.puntos[x.p.id].favor.map((t) => <li key={t} className="flex gap-2"><CircleCheck size={20} className="mt-0.5 shrink-0 text-ahorro-600" aria-label="A favor" />{t}</li>)}
                  {b.puntos[x.p.id].ojo.map((t) => <li key={t} className="flex gap-2"><AlertTriangle size={20} className="mt-0.5 shrink-0 text-ambar-700" aria-label="Ojo" />{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {xs.length > 0 && (
        <section aria-labelledby="datos" className="mt-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 id="datos" className="h2">Dato por dato</h2>
            {xs.length > 1 && <label className="flex min-h-12 cursor-pointer items-center gap-2"><input type="checkbox" className="size-6 accent-[#ffc712]" checked={soloDistinto} onChange={(e) => setSoloDistinto(e.target.checked)} />Solo lo que cambia</label>}
          </div>
          <div role="table" aria-label="Datos de los productos" className="overflow-clip rounded-lg bg-carta">
            <div role="row" className="sticky top-[120px] z-10 grid grid-cols-3 gap-2 bg-petroleo-50 px-2 py-2 sm:gap-4 lg:grid-cols-[10rem_repeat(3,minmax(0,1fr))] lg:px-0">
              <span role="columnheader" className="sr-only lg:not-sr-only lg:!px-3 lg:font-semibold">Dato</span>
              {xs.map((x, i) => <span key={x.p.id} role="columnheader" className="flex items-center gap-2 font-bold"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-petroleo-900 text-fondo">{i + 1}</span><span className="hidden truncate sm:block" title={x.p.nombre}>{x.p.nombre}</span></span>)}
            </div>
            {filas.map((f) => (
              <div key={f.nombre} role="row" className="grid grid-cols-3 gap-x-2 border-t border-petroleo-100 px-2 py-3 sm:gap-x-4 lg:grid-cols-[10rem_repeat(3,minmax(0,1fr))] lg:px-0">
                <span role="rowheader" className="col-span-3 font-medium text-petroleo-600 lg:col-span-1 lg:px-3">{f.nombre}</span>
                {f.celdas.map((c, i) => <span key={xs[i].p.id} role="cell" className="min-w-0 [overflow-wrap:break-word]">{c || <span className="text-petroleo-600">No lo dice</span>}</span>)}
              </div>
            ))}
          </div>
          <p className="mt-2 text-petroleo-600">Los datos salen de lo que publica cada tienda. Confirma precio, stock y calce antes de comprar.</p>
        </section>
      )}
      {eligiendo && <Elegir cerrar={() => setEligiendo(false)} />}
    </div>
  );
}

/** Ventana para buscar y sumar un producto. Parte por los parecidos al primero. */
function Elegir({ cerrar }: { cerrar: () => void }) {
  const { comparados, comparar, offers, vehicle } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);
  const primero = catalog.find((c) => c.id === comparados[0]);
  const tipo = primero && leerFicha(primero.nombre).tipo;
  const todos = buscarRepuestos({ catalog, offers, auto: vehicle, q, f: FILTROS, seguidos: [] }).filter((r) => !comparados.includes(r.p.id));
  const parecidos = tipo && !q.trim() ? todos.filter((r) => leerFicha(r.p.nombre).tipo === tipo) : [];
  const lista = [...parecidos, ...todos.filter((r) => !parecidos.includes(r))].slice(0, 20);
  return (
    <dialog ref={ref} aria-labelledby="elegir" onClose={cerrar} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-carta p-0 text-petroleo-900 backdrop:bg-black/70 sm:m-auto sm:h-[80vh] sm:max-w-xl sm:rounded-lg">
      <div className="flex h-full flex-col p-4">
        <div className="flex items-center justify-between"><h2 id="elegir" className="text-2xl font-bold">Elige un producto</h2><button type="button" aria-label="Cerrar" className="grid size-12 place-items-center" onClick={() => ref.current?.close()}><X /></button></div>
        <input autoFocus type="search" className="input my-2" aria-label="Buscar producto" placeholder="Busca: aceite, pastillas, radiador…" value={q} onChange={(e) => setQ(e.target.value)} />
        {parecidos.length > 0 && <p className="py-1 text-petroleo-600">Primero, los parecidos al que ya elegiste.</p>}
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {lista.map(({ p, ofertas: [o] }) => (
            <li key={p.id}><button type="button" className="flex w-full items-center gap-3 border-b border-petroleo-100 py-2 text-left hover:bg-petroleo-50" onClick={() => { comparar(p.id); ref.current?.close(); }}>
              <span className="size-16 shrink-0 rounded bg-white p-1"><ProductImage id={p.id} nombre={p.nombre} className="h-full w-full" /></span>
              <span className="min-w-0 flex-1"><span className="line-clamp-3 font-semibold leading-snug">{p.nombre}</span><span className="text-petroleo-600">{o ? <><b className="text-petroleo-900">{clp(o.price)}</b>{o.o.agotado ? " · Agotado" : o.o.origin === "demo" ? " · Ejemplo" : ""}</> : "Sin precio aún"}</span></span>
              <Plus className="shrink-0" aria-hidden="true" />
            </button></li>
          ))}
          {!lista.length && <li className="py-8 text-center">No encontramos ese producto. Prueba con otra palabra.</li>}
        </ul>
      </div>
    </dialog>
  );
}
