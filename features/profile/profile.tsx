"use client";
import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/brand/art";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, SectionTitle } from "@/components/ui/bits";
import { Input, Segmented, Select, Switch } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import { badges } from "@/services/reminders";
import type { DeliveryMode, MaxStores, Preferences } from "@/types";
import { cn } from "@/utils/cn";
import { today } from "@/utils/dates";
import { formatCLP, parseCLP } from "@/utils/money";

export function Profile() {
  const { preferences, savePreferences, stores, orders, vehicleReminders, vehicle, eraseMyData } = useApp();
  const [draft, setDraft] = useState(preferences);
  const [saved, setSaved] = useState(false);
  const [erase, setErase] = useState<"ask" | "working" | "failed">();
  const set = (patch: Partial<Preferences>) => { setDraft((d) => ({ ...d, ...patch })); setSaved(false); };
  const text = (key: "name" | "comuna" | "phone" | "email" | "workshop") => ({ value: draft[key], onChange: (e: { target: { value: string } }) => set({ [key]: e.target.value }) });
  const list = badges(orders, vehicleReminders, vehicle, today());
  return (
    <div className="grid gap-8">
      <h1 className="text-3xl">Hola, {preferences.name || "panita"}</h1>
      <section>
        <SectionTitle>Tus insignias</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-3">
          {list.map((b) => (
            <li key={b.id}><Card featured={b.earned} className="flex h-full items-center gap-4 sm:flex-col sm:text-center">
              <Icon name="trofeo" className={cn("size-14 shrink-0", !b.earned && "opacity-30 grayscale")} />
              <div><h3 className="text-lg">{b.name}</h3><p>{b.earned ? <span className="font-script text-xl text-red-text">¡Logro listo!</span> : b.how}</p></div>
            </Card></li>
          ))}
        </ul>
      </section>
      <form className="grid gap-8" onSubmit={(e) => { e.preventDefault(); savePreferences(draft); setSaved(true); }}>
        <section><SectionTitle>Tus datos</SectionTitle>
          <Card className="grid gap-4 sm:grid-cols-2">
            <Input label="Nombre" autoComplete="given-name" {...text("name")} /><Input label="Comuna" autoComplete="address-level3" {...text("comuna")} />
            <Input label="Teléfono" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" {...text("phone")} /><Input label="Correo" type="email" autoComplete="email" {...text("email")} />
          </Card></section>
        <section><SectionTitle>Cómo te gusta comprar</SectionTitle>
          <Card className="grid gap-5">
            <Input label="Taller de confianza" hint="Se usa al guardar autos nuevos." {...text("workshop")} />
            <Segmented label="Tipo de repuesto" value={draft.partKind} onChange={(partKind) => set({ partKind })} options={[{ value: "original", label: "Original" }, { value: "alternativo", label: "Alternativo" }, { value: "indiferente", label: "Me da igual" }]} />
            <Select label="Cómo lo recibes" value={draft.delivery} onChange={(e) => set({ delivery: e.target.value as DeliveryMode })}><option value="taller">Despacho a mi taller</option><option value="casa">Despacho a mi casa</option><option value="retiro">Retiro en tienda</option></Select>
            <Segmented label="Máximo de tiendas" value={String(draft.maxStores ?? "sin")} onChange={(v) => set({ maxStores: v === "sin" ? null : (Number(v) as MaxStores) })} options={[{ value: "1", label: "1" }, { value: "2", label: "2" }, { value: "sin", label: "Sin límite" }]} />
            <Input label="Presupuesto máximo (opcional)" inputMode="numeric" maxLength={12} placeholder="$700.000" hint="Te avisamos al comprar si te pasas." value={draft.maxBudget ? formatCLP(draft.maxBudget) : ""} onChange={(e) => set({ maxBudget: parseCLP(e.target.value) || undefined })} />
            <fieldset><legend className="mb-1 font-bold">Tiendas favoritas</legend>
              {stores.filter((s) => s.kind !== "taller").map((s) => (
                <label key={s.id} className="flex min-h-12 cursor-pointer items-center gap-3"><input type="checkbox" className="size-6 accent-black" checked={draft.favoriteStoreIds.includes(s.id)}
                  onChange={(e) => set({ favoriteStoreIds: e.target.checked ? [...draft.favoriteStoreIds, s.id] : draft.favoriteStoreIds.filter((x) => x !== s.id) })} />{s.name}</label>
              ))}
            </fieldset>
            <Switch label="Sonidos al terminar una compra" checked={draft.sounds} onChange={(sounds) => set({ sounds })} />
          </Card></section>
        <div className="flex flex-wrap items-center gap-4"><Button type="submit" size="lg">Guardar cambios</Button><p role="status" className="font-bold text-green-text">{saved && "Cambios guardados"}</p></div>
      </form>
      {eraseMyData && (
        <section><SectionTitle>Tu privacidad</SectionTitle>
          <Card className="grid gap-3">
            <p>Tu auto, tu carro y tu perfil quedan guardados para este navegador, sin cuenta ni clave. Si borras los datos del navegador, los pierdes.</p>
            <div><Button variant="secondary" disabled={erase === "working"} onClick={() => setErase("ask")}>{erase === "working" ? "Borrando…" : "Borrar mis datos"}</Button></div>
            {erase === "failed" && <p role="alert" className="font-bold text-red-text">No pudimos borrarlos. Intenta de nuevo.</p>}
          </Card>
          <ConfirmDialog open={erase === "ask"} onOpenChange={(open) => { if (!open) setErase((e) => (e === "ask" ? undefined : e)); }} title="¿Borrar todos tus datos?"
            description="Se eliminan tus autos, tu carro, tus pedidos y tu perfil. No se puede deshacer." confirmLabel="Borrar todo"
            onConfirm={() => { setErase("working"); eraseMyData().catch(() => setErase("failed")); }} />
        </section>
      )}
      <Link href="/demo" className="flex min-h-12 items-center justify-self-start text-muted">Modo demostración</Link>
    </div>
  );
}
