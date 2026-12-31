"use client";
import { useEffect, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, ImagePlus, Search, Volume2, VolumeX, X } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import BuscarPatente from "@/components/BuscarPatente";
import EscribirAuto from "@/components/EscribirAuto";
import { HelmetPicker } from "@/components/Helmet";
import { categoria } from "@/services/pilot";
import { AUTOS, carrocerias, tipoValido } from "@/services/autos";
import { CarDrawing } from "@/components/CarImage";
import { play } from "@/services/sound";
import { vinError, vinYears } from "@/utils/vin";
import type { Vehicle } from "@/types";

const COLORS: [string, string][] = [["Plata", "#b8c2cc"], ["Blanco", "#f8fafc"], ["Negro", "#334155"], ["Gris", "#64748b"], ["Rojo", "#dc2626"], ["Azul", "#2563eb"], ["Verde", "#15803d"], ["Amarillo", "#ffc712"]];
const STEPS = ["Marca", "Modelo", "Año", "Carrocería", "Pintura", "Motor", "Patente"];
const PLATE = /^[A-Za-z]{2}[- ]?[A-Za-z0-9]{2}[- ]?\d{2}$/;
const nowYear = () => new Date().getFullYear();

type Draft = Omit<Vehicle, "id">;
const blank: Draft = { marca: "", modelo: "", anio: 2018, version: "", fase: "", motor: "", patente: "", vin: "", tipo: "Sedán", color: "#64748b", foto: "" };

/** Reduce la foto antes de guardarla para que quepa en el navegador. */
function shrink(file: File): Promise<string> {
  return new Promise((ok, fail) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 800 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = fail;
    img.src = url;
  });
}

export default function CarCreator() {
  const { creator, setCreator } = useApp();
  return creator ? <Game key={creator === "nuevo" ? "nuevo" : creator.id} initial={creator} close={() => setCreator(null)} /> : null;
}

function Game({ initial, close }: { initial: Vehicle | "nuevo"; close: () => void }) {
  const { saveVehicle, setActive, notify, prefs, updatePrefs } = useApp();
  const router = useRouter();
  const editing = initial !== "nuevo";
  const [v, setV] = useState<Draft & { id?: string }>(editing ? { ...blank, ...initial } : blank);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  /** Auto escrito o encontrado por patente, a la espera de un "sí, es mi auto". */
  const [hallado, setHallado] = useState(false);
  const [sound, setSound] = useState(false);

  const sfx = (k: Parameters<typeof play>[0]) => sound && play(k);
  const set = (change: Partial<Draft>) => { setV((x) => ({ ...x, ...change })); setError(""); };
  const pick = (change: Partial<Draft>) => { set(change); sfx("select"); };

  useEffect(() => {
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [close]);

  const problem = (s: number): string => {
    if (s === 0 && !v.marca.trim()) return "Elige o escribe la marca.";
    if (s === 1 && !v.modelo.trim()) return "Elige o escribe el modelo.";
    if (s === 2 && (!Number.isInteger(v.anio) || v.anio < 1950 || v.anio > nowYear() + 1)) return "Ese año no es válido.";
    if (s === 6) {
      if (v.patente.trim() && !PLATE.test(v.patente.trim())) return "Revisa la patente, por ejemplo BB-CD 32, o déjala vacía.";
      return vinError(v.vin) ?? "";
    }
    return "";
  };

  function next() {
    const p = problem(step);
    if (p) return setError(p);
    if (step < STEPS.length - 1) { sfx("next"); setV((x) => ({ ...x, tipo: tipoValido(x) })); setStep(step + 1); return; }
    guardar();
  }

  function guardar() {
    // Al terminar, revisa los pasos obligatorios (por si se saltó alguno al editar).
    const bad = STEPS.findIndex((_, i) => problem(i));
    if (bad >= 0) { setHallado(false); setStep(bad); return setError(problem(bad)); }
    const saved: Vehicle = { ...v, tipo: tipoValido(v), id: v.id ?? `v${Date.now()}`, patente: v.patente.toUpperCase().trim(), vin: v.vin.toUpperCase() };
    saveVehicle(saved); setActive(saved.id); setV(saved); setDone(true); sfx("win");
  }

  const filled = [v.marca, v.modelo, v.anio, v.tipo, v.color, v.version, v.fase, v.motor, v.patente, v.vin, v.foto].filter(Boolean).length;
  const power = Math.round((filled / 11) * 100);
  const enter = (e: KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); next(); } };
  const tile = (active: boolean) => `rounded border-2 px-3 py-3 text-sm font-bold transition-colors ${active ? "border-ambar-400 bg-ambar-400 text-slate-900" : "border-white/15 bg-white/5 text-white hover:border-ambar-400/60"}`;
  const field = "w-full rounded border-2 border-white/15 bg-white/10 px-3 py-2.5 text-white placeholder:text-white/40 outline-none focus:border-ambar-400";
  const go = (path: string) => { close(); router.push(path); };

  return (
    <MotionConfig reducedMotion="user">
      <div role="dialog" aria-modal="true" aria-label="Creador de tu auto" className="fixed inset-0 z-40 overflow-y-auto bg-[#1a1a1a] text-white">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col p-4">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="flex justify-between text-xs font-bold text-ambar-400"><span>{done ? "Listo" : hallado ? "Confirma tu auto" : `Paso ${step + 1} de ${STEPS.length} · ${STEPS[step]}`}</span><span>Ficha {power}%</span></p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/20"><motion.div className="h-full rounded-full bg-ambar-400" animate={{ width: `${done ? 100 : Math.max(6, (step / STEPS.length) * 100)}%` }} /></div>
            </div>
            <button type="button" aria-label={sound ? "Silenciar" : "Activar sonido"} aria-pressed={!sound} onClick={() => setSound(!sound)} className="rounded-full bg-white/10 p-2">{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
            <button type="button" aria-label="Cerrar" onClick={close} className="rounded-full bg-white/10 p-2"><X size={18} /></button>
          </div>

          {/* Escenario: el auto reacciona a cada elección */}
          <div className="relative mt-3 h-52 shrink-0 overflow-hidden rounded-lg bg-[#dfe3e7]">
            <AnimatePresence mode="popLayout">
              <motion.div key={v.tipo + (v.foto ? "f" : "")} className="absolute inset-x-0 bottom-6 mx-auto w-full max-w-sm px-6"
                initial={{ x: -420, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 420, opacity: 0 }} transition={{ type: "spring", stiffness: 110, damping: 16 }}>
                <motion.div key={v.color} initial={{ scale: 1.07 }} animate={{ scale: 1 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {v.foto ? <img src={v.foto} alt="Tu auto" className="mx-auto h-40 rounded border-4 border-white/20 object-cover" /> : <CarDrawing tipo={v.tipo} color={v.color} className="h-40 w-full" />}
                </motion.div>
              </motion.div>
            </AnimatePresence>
            <p className="absolute left-3 top-2 text-lg font-bold text-neutral-900">{v.marca || "¿Marca?"} <span>{v.modelo}</span></p>
            {(step >= 2 || hallado) && <p className="absolute right-3 top-2 rounded-lg bg-neutral-900 px-2 py-1 text-sm font-bold">{v.anio}</p>}
            {v.patente && <p className="absolute bottom-2 right-3 rounded-md border-2 border-slate-900 bg-white px-2 text-sm font-bold tracking-widest text-slate-900">{v.patente.toUpperCase()}</p>}
          </div>

          {done ? (
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: "spring" }} className="mt-4 rounded-lg border-2 border-ambar-400 bg-white/5 p-5 text-center">
              <p className="text-2xl font-bold text-ambar-400">{editing ? "Cambios guardados" : "Tu auto quedó guardado"}</p>
              <p className="mt-1 text-sm">{v.marca} {v.modelo} {v.anio} se guardó en este navegador.</p>
              <p className="mt-2 inline-block rounded-full bg-ambar-400 px-3 py-1 text-sm font-bold text-slate-900">{categoria(v as Vehicle).nombre}</p>
              <div className="mt-3 rounded-lg bg-white p-3 text-slate-900">
                <p className="mb-2 font-bold">Ahora elige tu casco de piloto</p>
                <HelmetPicker value={prefs.casco ?? { color: "#dc2626", emblema: "🏁" }} onChange={(casco) => { updatePrefs({ casco }); sfx("select"); }} />
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <button className="btn-primary" onClick={() => { go("/buscar"); }}><Search size={16} />Buscar para mi auto</button>
                <button className="btn border border-white/40" onClick={() => { notify("Arma tu lista y genera el mensaje."); go("/lista"); }}>Armar mi lista</button>
                <button className="btn border border-white/30" onClick={() => go("/garage")}>Ver mi garage</button>
              </div>
            </motion.div>
          ) : (
            <motion.div key={step} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="mt-4 flex-1" onKeyDown={hallado ? undefined : enter}>
              {hallado && <div className="text-center">
                <h2 className="text-2xl font-bold">¿Es este tu auto?</h2>
                <p className="mt-2 text-xl font-bold text-ambar-400">{v.marca} {v.modelo} {v.anio}</p>
                <p className="text-white/70">{[v.version, v.motor, v.tipo].filter(Boolean).join(" · ")}</p>
                {carrocerias(v.marca, v.modelo).length > 1 && <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Carrocería">
                  {carrocerias(v.marca, v.modelo).map((t) => <button key={t} type="button" aria-pressed={v.tipo === t} className={tile(v.tipo === t)} onClick={() => pick({ tipo: t })}>{t}</button>)}
                </div>}
                <div className="mt-5 grid gap-2">
                  <button type="button" className="btn-primary text-lg" onClick={guardar}><Check size={20} />Sí, guardar mi auto</button>
                  <button type="button" className="btn border border-white/40" onClick={() => setHallado(false)}>Corregir algo</button>
                </div>
              </div>}
              {step === 0 && !hallado && <>
                {!editing && <BuscarPatente inicial={v.patente} onAuto={(patente, d) => { setV((x) => ({ ...x, ...d, patente, tipo: d.tipo ?? tipoValido({ ...d, tipo: x.tipo }) })); setError(""); setHallado(true); sfx("next"); }} />}
                {!editing && <EscribirAuto onAuto={(a) => { setV((x) => ({ ...x, ...a, tipo: tipoValido({ ...a, tipo: x.tipo }) })); setError(""); setHallado(true); sfx("next"); }} />}
                <h2 className="mb-3 text-xl font-bold">{editing ? "¿Qué marca es?" : "O elige la marca"}</h2>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{Object.keys(AUTOS).map((b) => <button key={b} type="button" className={tile(v.marca === b)} onClick={() => pick(v.marca === b ? { marca: b } : { marca: b, modelo: "", version: "", fase: "", motor: "", foto: "" })}>{b}</button>)}</div>
                <input className={`${field} mt-3`} aria-label="Otra marca" placeholder="¿Otra marca? Escríbela" value={v.marca in AUTOS ? "" : v.marca} onChange={(e) => set({ marca: e.target.value })} />
              </>}
              {step === 1 && <>
                <h2 className="mb-3 text-xl font-bold">¿Qué modelo es?</h2>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{Object.keys(AUTOS[v.marca] ?? {}).map((m) => <button key={m} type="button" className={tile(v.modelo === m)} onClick={() => pick({ modelo: m, tipo: tipoValido({ marca: v.marca, modelo: m, tipo: v.tipo }) })}>{m}</button>)}</div>
                <input className={`${field} mt-3`} aria-label="Otro modelo" placeholder="¿Otro modelo? Escríbelo" value={v.modelo in (AUTOS[v.marca] ?? {}) ? "" : v.modelo} onChange={(e) => set({ modelo: e.target.value })} />
              </>}
              {step === 2 && <>
                <h2 className="mb-3 text-center text-xl font-bold">¿De qué año es?</h2>
                <div className="flex items-center justify-center gap-4">
                  <button type="button" aria-label="Año anterior" className={tile(false)} onClick={() => pick({ anio: Math.max(1950, v.anio - 1) })}><ChevronLeft /></button>
                  <input type="number" aria-label="Año" className="w-40 bg-transparent text-center text-6xl font-bold text-ambar-400 outline-none" value={v.anio} onChange={(e) => set({ anio: Number(e.target.value) })} />
                  <button type="button" aria-label="Año siguiente" className={tile(false)} onClick={() => pick({ anio: Math.min(nowYear() + 1, v.anio + 1) })}><ChevronRight /></button>
                </div>
                <input type="range" aria-label="Deslizar año" min={1980} max={nowYear() + 1} value={v.anio} onChange={(e) => set({ anio: Number(e.target.value) })} className="mt-4 w-full accent-ambar-400" />
              </>}
              {step === 3 && <>
                <h2 className="mb-1 text-xl font-bold">{carrocerias(v.marca, v.modelo).length > 1 ? "Elige la carrocería" : "Esta es tu carrocería"}</h2>
                <p className="mb-3 text-sm text-white/70">Las que existen para {v.marca} {v.modelo}.</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{carrocerias(v.marca, v.modelo).map((t) => <button key={t} type="button" className={tile(v.tipo === t)} onClick={() => pick({ tipo: t })}><CarDrawing tipo={t} color={v.tipo === t ? v.color : "#94a3b8"} className="w-full" />{t}</button>)}</div>
              </>}
              {step === 4 && <>
                <h2 className="mb-3 text-xl font-bold">¿De qué color es?</h2>
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">{COLORS.map(([name, hex]) => (
                  <button key={hex} type="button" aria-pressed={v.color === hex} onClick={() => pick({ color: hex, foto: "" })} className="flex flex-col items-center gap-1 text-xs font-bold">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-full border-4 transition hover:scale-110 ${v.color === hex ? "border-ambar-400" : "border-white/20"}`} style={{ background: hex }}>{v.color === hex && <Check className={name === "Blanco" || name === "Plata" ? "text-slate-900" : "text-white"} />}</span>{name}
                  </button>
                ))}</div>
                <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded border-2 border-dashed border-white/30 p-3 text-sm font-bold hover:border-ambar-400"><ImagePlus size={18} />{v.foto ? "Cambiar mi foto" : "O sube una foto de tu auto (opcional)"}
                  <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (!file.type.startsWith("image/") || file.size > 15 * 1024 * 1024) return setError("Elige una imagen de hasta 15 MB.");
                    try { set({ foto: await shrink(file) }); sfx("select"); } catch { setError("No se pudo leer esa imagen."); }
                  }} />
                </label>
              </>}
              {step === 5 && <>
                <h2 className="mb-1 text-xl font-bold">Versión y motor</h2>
                <p className="mb-3 text-sm text-white/70">Ayuda a saber qué repuesto calza. Si no lo sabes, déjalo vacío.</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {([["version", "Versión", "Ej: Zen 1.6"], ["fase", "Fase", "Ej: Fase II"], ["motor", "Motor", "Ej: K7M"]] as const).map(([k, l, ph]) => (
                    <label key={k} className="text-xs font-bold text-ambar-400">{l}<input className={`${field} mt-1 text-sm`} placeholder={ph} value={v[k]} onChange={(e) => set({ [k]: e.target.value })} /></label>
                  ))}
                </div>
              </>}
              {step === 6 && <>
                <h2 className="mb-3 text-center text-xl font-bold">¿Cuál es la patente? (opcional)</h2>
                <div className="mx-auto w-full max-w-xs rounded border-4 border-slate-900 bg-white p-2 ring-4 ring-white/30">
                  <input autoFocus aria-label="Patente" maxLength={9} placeholder="AB·CD·12" value={v.patente} onChange={(e) => set({ patente: e.target.value.toUpperCase() })} className="w-full bg-transparent text-center text-4xl font-bold tracking-widest text-slate-900 outline-none placeholder:text-slate-300" />
                  <p className="text-center text-base font-bold tracking-[.4em] text-slate-500">CHILE</p>
                </div>
                <label className="mt-4 block text-xs font-bold text-ambar-400">VIN (opcional · está en el padrón y en el SOAP)<input className={`${field} mt-1 text-sm`} maxLength={17} value={v.vin} onChange={(e) => set({ vin: e.target.value.toUpperCase() })} /></label>
                {vinYears(v.vin).length > 0 && <p className="mt-2 text-sm">Según el VIN, el año podría ser: {vinYears(v.vin).map((y) => <button key={y} type="button" className={`${tile(v.anio === y)} mr-2 py-1`} onClick={() => pick({ anio: y })}>{y}</button>)}</p>}
              </>}
            </motion.div>
          )}

          {!done && !hallado && (
            <div className="sticky bottom-0 -mx-4 mt-4 bg-[#2c2a2a] px-4 py-3">
              {error && <p role="alert" className="mb-2 text-center text-sm font-bold text-red-300">{error}</p>}
              <div className="flex gap-2">
                <button type="button" className="btn border border-white/30" disabled={step === 0} onClick={() => { setStep(step - 1); setError(""); }}><ChevronLeft size={16} />Atrás</button>
                <button type="button" className="btn-primary flex-1 text-base" onClick={next}>{step === STEPS.length - 1 ? "Guardar mi auto" : "Siguiente"}<ChevronRight size={18} /></button>
                {editing && step < STEPS.length - 1 && <button type="button" className="btn border border-white/40" onClick={() => { setStep(STEPS.length - 1); setError(""); }}>Ir al final</button>}
              </div>
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
