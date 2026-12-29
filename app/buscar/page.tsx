"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Select from "@/components/Select";
import { CATEGORIAS } from "@/components/categorias";
import { MARCAS, TIENDAS } from "@/config";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { buscarRepuestos, FILTROS, type Filtros } from "@/services/buscar";

export default function Page() {
  return <Suspense><Buscar /></Suspense>;
}
/** Cada búsqueda es una dirección (/buscar?q=...&zona=...): se puede compartir y volver atrás. */
function Buscar() {
  const params = useSearchParams();
  return <Resultados key={params.toString()} q={params.get("q") ?? ""} inicial={Object.fromEntries(Object.keys(FILTROS).map((k) => [k, params.get(k) ?? ""])) as Filtros} />;
}

function Resultados({ q, inicial }: { q: string; inicial: Filtros }) {
  const { vehicle, stores, offers, seguidos, recientes, setCreator } = useApp();
  const [f, setF] = useState(inicial);
  const [paraMiAuto, setParaMiAuto] = useState(true);
  const [ver, setVer] = useState(12);
  const [abierto, setAbierto] = useState(false);
  const auto = paraMiAuto ? vehicle : null;
  const cambiar = (c: Partial<Filtros>) => { setF((x) => ({ ...x, ...c })); setVer(12); };
  const res = buscarRepuestos({ catalog, offers, auto, q, f, seguidos });
  const activos = Object.entries(f).filter(([k, v]) => v && k !== "orden" && k !== "siguiendo").length;
  const titulo = f.siguiendo ? "Repuestos guardados" : q ? `Resultados para “${q}”` : f.zona || "Todos los repuestos";
  const tienda = TIENDAS.find((t) => t.id === f.tienda);
  const select = (k: keyof Filtros, label: string, options: [string, string][], todos = "Todas") => <Select label={label} value={f[k]} options={[["", todos], ...options]} onChange={(v) => cambiar({ [k]: v })} />;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">{titulo}</h1><p className="mt-1 text-petroleo-600">{res.length} {res.length === 1 ? "repuesto" : "repuestos"}{auto && ` · revisados para tu ${auto.marca} ${auto.modelo} ${auto.anio}`}</p></div>
        <div className="flex w-full gap-2 sm:w-auto">
          <button type="button" className="btn-soft flex-1 lg:hidden" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}><SlidersHorizontal size={18} />Filtros{activos > 0 && ` (${activos})`}</button>
          <Select className="flex-1 sm:w-56" ariaLabel="Ordenar" value={f.orden} options={[["", "Recomendados"], ["menor", "Menor precio"], ["mayor", "Mayor precio"]]} onChange={(orden) => cambiar({ orden })} />
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[250px_1fr]">
        <aside aria-label="Filtros" className={`card space-y-4 ${abierto ? "" : "hidden lg:block"}`}>
          {vehicle
            ? <Select label="Buscar para" value={paraMiAuto ? "si" : ""} options={[["si", `Mi ${vehicle.modelo} ${vehicle.anio}`], ["", "Cualquier auto"]]} onChange={(v) => { setParaMiAuto(!!v); if (!v) cambiar({ compat: "" }); }} />
            : <div><p className="mb-2">Agrega tu auto y te decimos si el repuesto le sirve.</p><button type="button" className="btn-soft w-full" onClick={() => setCreator("nuevo")}>Agregar mi auto</button></div>}
          {select("zona", "Categoría", [...CATEGORIAS.map((c): [string, string] => [c.zona, c.zona]), ["Otros", "Otros"]])}
          {select("marca", "Marca del auto", MARCAS.map((m) => [m, m]))}
          {select("tienda", "Tienda", stores.map((s) => [s.id, s.nombre]))}
          {select("tipo", "Tipo", [["original", "Original"], ["alternativo", "Alternativo"], ["desconocido", "No informado"]], "Todos")}
          {auto && select("compat", "Compatibilidad", [["verde", "Compatible"], ["amarillo", "Por verificar"], ["rojo", "Incompatible"]])}
          <div className="grid grid-cols-2 gap-2">{(["min", "max"] as const).map((k) => <label key={k}><span className="label">{k === "min" ? "Desde $" : "Hasta $"}</span><input type="number" min={0} inputMode="numeric" className="input" value={f[k]} onChange={(e) => cambiar({ [k]: e.target.value })} /></label>)}</div>
          {activos > 0 && <button type="button" className="btn-soft w-full" onClick={() => cambiar({ ...FILTROS, orden: f.orden, siguiendo: f.siguiendo })}>Limpiar filtros</button>}
        </aside>
        <div className="min-w-0">
          {!q && recientes.length > 0 && !activos && !f.siguiendo && <p className="mb-4 flex flex-wrap items-center gap-x-4"><span className="text-petroleo-600">Buscaste hace poco:</span>{recientes.slice(0, 4).map((r) => <Link key={r} href={`/buscar?q=${encodeURIComponent(r)}`} className="inline-flex min-h-11 items-center underline">{r}</Link>)}</p>}
          {!res.length && (
            <div className="card py-12 text-center">
              <p className="text-xl font-bold">{f.siguiendo ? "Todavía no guardas repuestos" : "No encontramos ese repuesto"}</p>
              <p className="mt-1 text-petroleo-600">{f.siguiendo ? "Toca el corazón de un repuesto para guardarlo aquí." : "Prueba con otra palabra o quita filtros."}</p>
              {!f.siguiendo && TIENDAS[0]?.ventas[0] && <a className="btn-primary mt-4" target="_blank" rel="noreferrer" href={`https://wa.me/${(tienda ?? TIENDAS[0]).ventas[0].replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, busco ${q || "un repuesto"}${vehicle ? ` para mi ${vehicle.marca} ${vehicle.modelo} ${vehicle.anio}` : ""}.`)}`}>Preguntar a {(tienda ?? TIENDAS[0]).nombre}</a>}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 md:grid-cols-3">{res.slice(0, ver).map((r) => <ProductCard key={r.p.id} {...r} />)}</div>
          {res.length > ver && <button type="button" className="btn-soft mt-5 w-full" onClick={() => setVer(ver + 12)}>Ver más repuestos ({res.length - ver})</button>}
        </div>
      </div>
    </div>
  );
}
