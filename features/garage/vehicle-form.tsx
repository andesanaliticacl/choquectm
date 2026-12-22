"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { CarArt, Mascot } from "@/components/brand/art";
import { Confetti } from "@/components/celebration";
import { Button } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/bits";
import { Input, Select } from "@/components/ui/form";
import { Stepper } from "@/components/ui/stepper";
import { useApp } from "@/contexts/app-state";
import { CAR_CATALOG, CAR_COLORS, DEFAULT_WORKSHOP, type CatalogVersion } from "@/mock/seed";
import { plateLookup } from "@/services/plateLookup";
import type { Vehicle } from "@/types";
import { cn } from "@/utils/cn";
import { isValidPlate, normalizePlate } from "@/utils/plate";
import { isValidVin, normalizeVin, suggestYearFromVin } from "@/utils/vin";
import { getPlateDraft, setPlateDraft } from "./plate-draft";
import { PLATE_ERROR, plateInputProps } from "./plate-form";

const OTHER = "otro";
const UNKNOWN = "no-se";
const label = (v: CatalogVersion) => (v.phase && v.phase !== v.name ? `${v.name} · ${v.phase}` : v.name);

interface Draft {
  plate: string; make: string; model: string; otherMake: string; otherModel: string; year: string;
  version: string; engine: string; vin: string; color: string; nickname: string; mileage: string; workshop: string;
}

function toDraft(v: Vehicle | undefined, workshop: string): Draft {
  if (!v) {
    return { plate: getPlateDraft(), make: "", model: "", otherMake: "", otherModel: "", year: "", version: "", engine: "", vin: "",
      color: CAR_COLORS[0]!.hex, nickname: "", mileage: "", workshop };
  }
  const versions = CAR_CATALOG[v.make]?.[v.model];
  const match = versions?.find((x) => (x.name === v.version || x.name === v.phase) && x.phase === v.phase);
  return {
    plate: v.plate, make: versions ? v.make : OTHER, model: versions ? v.model : "", otherMake: versions ? "" : v.make, otherModel: versions ? "" : v.model,
    year: String(v.year), version: match ? label(match) : UNKNOWN, engine: v.engine ?? UNKNOWN, vin: v.vin ?? "", color: v.color,
    nickname: v.nickname ?? "", mileage: v.mileageKm?.toString() ?? "", workshop: v.workshop,
  };
}

export function VehicleForm({ editing }: { editing?: Vehicle }) {
  const { saveVehicle, preferences } = useApp();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(() => toDraft(editing, preferences.workshop || DEFAULT_WORKSHOP));
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [saved, setSaved] = useState<string>();
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [step, saved]);

  const set = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch))));
  };
  const field = (key: keyof Draft) => ({ value: draft[key], error: errors[key], onChange: (e: { target: { value: string } }) => set({ [key]: e.target.value }) });

  const other = draft.make === OTHER;
  const currentYear = new Date().getFullYear();
  const allVersions = CAR_CATALOG[draft.make]?.[draft.model] ?? [];
  const years = other
    ? Array.from({ length: 40 }, (_, i) => currentYear + 1 - i)
    : [...new Set(allVersions.flatMap((v) => Array.from({ length: v.to - v.from + 1 }, (_, i) => v.from + i)))].sort((a, b) => b - a);
  const versionsFor = (year: string) => allVersions.filter((v) => Number(year) >= v.from && Number(year) <= v.to);
  const versions = versionsFor(draft.year);
  const version = versions.find((v) => label(v) === draft.version);
  const engines = version?.engines ?? [...new Set(versions.flatMap((v) => v.engines))];
  const suggestedYear = suggestYearFromVin(draft.vin, currentYear);

  const pickYear = (year: string) => {
    const options = versionsFor(year);
    set({ year, version: options.length === 1 ? label(options[0]!) : "", engine: "" });
  };

  const next = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (step === 0) {
      if (!isValidPlate(draft.plate)) found.plate = PLATE_ERROR;
    } else if (step === 1) {
      if (!draft.make) found.make = "Elige la marca.";
      if (other && !draft.otherMake.trim()) found.otherMake = "Escribe la marca.";
      if (other && !draft.otherModel.trim()) found.otherModel = "Escribe el modelo.";
      if (!other && !draft.model) found.model = "Elige el modelo.";
      if (!draft.year) found.year = "Elige el año.";
      if (!other && !draft.version) found.version = "Elige la versión, o “No lo sé”.";
      if (!other && !draft.engine) found.engine = "Elige el motor, o “No lo sé”.";
      if (draft.vin && !isValidVin(draft.vin)) found.vin = "El VIN tiene 17 caracteres y no usa I, O ni Q.";
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    if (step === 0 && !editing) {
      // Hoy nunca encuentra. Con un proveedor real, el paso 2 llegará completado.
      const r = await plateLookup.lookup(normalizePlate(draft.plate));
      if (r.found && r.vehicle.make && r.vehicle.model) {
        set({ make: r.vehicle.make, model: r.vehicle.model, year: r.vehicle.year?.toString() ?? "", vin: r.vehicle.vin ?? "" });
      }
    }
    if (step < 2) return setStep(step + 1);

    const model = other ? draft.otherModel.trim() : draft.model;
    saveVehicle({
      id: editing?.id, plate: draft.plate, make: other ? draft.otherMake.trim() : draft.make, model, year: Number(draft.year),
      version: version && version.name !== version.phase ? version.name : undefined, phase: version?.phase,
      engine: (other ? draft.engine.trim() : draft.engine) && draft.engine !== UNKNOWN ? draft.engine.trim() : undefined,
      vin: draft.vin ? normalizeVin(draft.vin) : undefined, color: draft.color, nickname: draft.nickname.trim() || undefined,
      mileageKm: draft.mileage ? Number(draft.mileage.replace(/\D/g, "")) : undefined, workshop: draft.workshop.trim() || DEFAULT_WORKSHOP,
    });
    setPlateDraft("");
    setSaved(`${model} ${draft.year}`);
  };

  if (saved) {
    return (
      <div className="mx-auto grid max-w-md justify-items-center gap-5 py-8 text-center">
        <Confetti />
        <div className="flex items-end"><Mascot className="w-28" /><CarArt color={draft.color} className="w-28" /></div>
        <h1 ref={heading} tabIndex={-1} className="text-3xl outline-none">Listo. Desde ahora, todo lo que veas es para tu {saved}.</h1>
        <Button asChild size="lg" className="w-full"><Link href="/">Ver lo mío</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <Stepper current={step} steps={[{ label: "Patente" }, { label: "Tu auto" }, { label: "Personaliza" }]} />
      <h1 ref={heading} tabIndex={-1} className="mb-2 text-3xl outline-none">
        {step === 0 ? "¿Cuál es tu patente?" : step === 1 ? "¿Qué auto es?" : "Hazlo tuyo"}
      </h1>
      <form noValidate onSubmit={next} className="grid gap-5">
        {step === 0 && (
          <Input label="Patente" hint="Da lo mismo si la escribes con puntos o guiones." {...field("plate")} {...plateInputProps} />
        )}

        {step === 1 && (
          <>
            <Select label="Marca" {...field("make")} onChange={(e) => set({ make: e.target.value, model: "", year: "", version: "", engine: "" })}>
              <option value="">Elige una marca</option>
              {Object.keys(CAR_CATALOG).map((m) => <option key={m}>{m}</option>)}
              <option value={OTHER}>Otra marca o modelo</option>
            </Select>
            {other ? (
              <>
                <Input label="Escribe la marca" {...field("otherMake")} />
                <Input label="Escribe el modelo" {...field("otherModel")} />
              </>
            ) : (
              <Select label="Modelo" disabled={!draft.make} {...field("model")} onChange={(e) => set({ model: e.target.value, year: "", version: "", engine: "" })}>
                <option value="">Elige un modelo</option>
                {Object.keys(CAR_CATALOG[draft.make] ?? {}).map((m) => <option key={m}>{m}</option>)}
              </Select>
            )}
            <Select label="Año" disabled={!other && !draft.model} {...field("year")} onChange={(e) => pickYear(e.target.value)}>
              <option value="">Elige el año</option>
              {years.map((y) => <option key={y}>{y}</option>)}
            </Select>
            {other ? (
              <Input label="Motor (opcional)" hint="Sale en el padrón. Ejemplo: 1.6." {...field("engine")} />
            ) : (
              <>
                <Select label="Versión o fase" disabled={!draft.year} {...field("version")} onChange={(e) => set({ version: e.target.value, engine: "" })}
                  hint="La fase es el rediseño del modelo. De una a otra cambian focos, capó y más.">
                  <option value="">Elige la versión</option>
                  {versions.map((v) => <option key={label(v)}>{label(v)}</option>)}
                  <option value={UNKNOWN}>No lo sé</option>
                </Select>
                <Select label="Motor" disabled={!draft.version} {...field("engine")}>
                  <option value="">Elige el motor</option>
                  {engines.map((x) => <option key={x}>{x}</option>)}
                  <option value={UNKNOWN}>No lo sé</option>
                </Select>
              </>
            )}
            <Input label="VIN o número de chasis (opcional)" {...field("vin")} maxLength={20} autoComplete="off" spellCheck={false} className="uppercase"
              hint="El VIN ayuda, pero confirma el motor con tu padrón." />
            {suggestedYear && String(suggestedYear) !== draft.year && (
              <Notice tone="sky">
                <p>Según el VIN, tu auto podría ser {suggestedYear}. Confírmalo con el padrón.</p>
                {years.includes(suggestedYear) && <Button variant="secondary" className="mt-2" onClick={() => pickYear(String(suggestedYear))}>Sí, es {suggestedYear}</Button>}
              </Notice>
            )}
            <details className="rounded-xl border-2 border-line bg-surface p-3">
              <summary className="min-h-8 font-bold">¿Dónde encuentro el VIN?</summary>
              <div className="mt-3 rounded-lg border-2 border-black p-3" role="img" aria-label="Dibujo de un padrón con la línea del número de chasis destacada">
                <p className="font-bold">Padrón o SOAP</p>
                <div className="mt-2 grid gap-2">
                  <span className="h-3 w-2/3 bg-line" />
                  <span className="border-2 border-black bg-yellow px-2 py-1 font-bold">N° de chasis / VIN: 17 caracteres</span>
                  <span className="flex items-center gap-2"><span className="border-2 border-dashed border-black px-2 py-1 font-bold">N° de motor</span> aquí confirmas el motor</span>
                </div>
              </div>
            </details>
          </>
        )}

        {step === 2 && (
          <>
            <Card featured className="grid justify-items-center gap-2">
              <CarArt color={draft.color} className="w-36" />
              <p className="font-display text-xl font-normal">{draft.nickname || `${other ? draft.otherModel : draft.model} ${draft.year}`}</p>
            </Card>
            <fieldset>
              <legend className="mb-2 font-bold">Color</legend>
              <div className="grid grid-cols-5 gap-2">
                {CAR_COLORS.map((c) => (
                  <label key={c.hex} title={c.name} style={{ background: c.hex }}
                    className={cn("grid h-14 cursor-pointer place-items-center rounded-xl border-2 border-line has-checked:border-[3px] has-checked:border-black has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-700")}>
                    <input type="radio" name="color" aria-label={c.name} className="peer sr-only" checked={draft.color === c.hex} onChange={() => set({ color: c.hex })} />
                    <Check aria-hidden className="hidden size-7 rounded-full border-2 border-black bg-surface p-0.5 peer-checked:block" />
                  </label>
                ))}
              </div>
            </fieldset>
            <Input label="Apodo (opcional)" placeholder="La Bala" maxLength={20} {...field("nickname")} />
            <Input label="Kilometraje aproximado (opcional)" inputMode="numeric" placeholder="80.000" maxLength={9} hint="Lo usamos para avisarte de la mantención." {...field("mileage")} />
            <Input label="Tu taller de confianza" hint={draft.workshop === DEFAULT_WORKSHOP ? "Es nuestro taller partner. Puedes escribir otro." : undefined} {...field("workshop")} />
          </>
        )}

        <div className="flex gap-3">
          {step > 0 && <Button variant="secondary" size="lg" onClick={() => setStep(step - 1)}>Atrás</Button>}
          <Button type="submit" size="lg" className="flex-1">{step < 2 ? "Continuar" : editing ? "Guardar cambios" : "Guardar mi auto"}</Button>
        </div>
      </form>
    </div>
  );
}
