"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Segmented, Select } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import type { PartKind } from "@/types";
import { finalPrice, formatCLP, parseCLP } from "@/utils/money";

export function ManualQuoteDialog({ open, onOpenChange, partId }: { open: boolean; onOpenChange: (o: boolean) => void; partId?: string }) {
  const { vehicle, items, parts, stores, addManualOffer } = useApp();
  const options = items.flatMap((i) => parts.find((p) => p.id === i.partId) ?? []);
  const [part, setPart] = useState(partId ?? "");
  const [store, setStore] = useState("");
  const [price, setPrice] = useState("");
  const [vat, setVat] = useState<"con" | "neto">("con");
  const [confirmed, setConfirmed] = useState<"si" | "no">("no");
  const [kind, setKind] = useState<PartKind | "">("");
  const [code, setCode] = useState("");
  const [until, setUntil] = useState("");
  const [errors, setErrors] = useState<{ part?: string; store?: string; price?: string }>({});
  const amount = parseCLP(price);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = {
      ...(!part && { part: "Elige la pieza." }), ...(!store && { store: "Elige la tienda." }),
      ...(!amount && { price: "Escribe el precio en pesos." }),
    };
    setErrors(found);
    if (Object.keys(found).length || !amount) return;
    addManualOffer({
      partId: part, storeId: store, price: amount, priceIncludesVat: vat === "con", code: code.trim() || undefined, kind: kind || undefined, validUntil: until || undefined,
      fitment: confirmed === "si" ? { confirmedVehicleId: vehicle!.id } : { make: vehicle!.make, model: vehicle!.model },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Agregar cotización manual" description="Anota lo que te dijo la tienda.">
      <form noValidate onSubmit={submit} className="grid gap-4">
        <Select label="Pieza" value={part} error={errors.part} onChange={(e) => setPart(e.target.value)}>
          <option value="">Elige la pieza</option>{options.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select label="Tienda" value={store} error={errors.store} onChange={(e) => setStore(e.target.value)}>
          <option value="">Elige la tienda</option>{stores.filter((s) => s.kind !== "taller").map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <Input label="Precio por unidad" inputMode="numeric" placeholder="$45.000" maxLength={12} value={price} error={errors.price} onChange={(e) => setPrice(e.target.value)} />
        <Segmented label="¿El precio incluye IVA?" value={vat} onChange={setVat} options={[{ value: "con", label: "Sí, es final" }, { value: "neto", label: "No, es neto" }]} />
        {amount !== undefined && vat === "neto" && <p aria-live="polite">Precio final con IVA: <strong className="price">{formatCLP(finalPrice(amount, false))}</strong></p>}
        <Segmented label={`¿Te confirmaron que sirve para tu ${[vehicle!.model, vehicle!.year, vehicle!.phase, vehicle!.engine && `motor ${vehicle!.engine}`].filter(Boolean).join(" ")}?`} value={confirmed} onChange={setConfirmed}
          options={[{ value: "si", label: "Sí" }, { value: "no", label: "No o no sé" }]} />
        <details>
          <summary className="flex min-h-12 items-center font-bold underline underline-offset-4">Agregar código, tipo o vigencia</summary>
          <div className="mt-2 grid gap-4">
            <Input label="Código" maxLength={40} value={code} onChange={(e) => setCode(e.target.value)} />
            <Select label="Tipo" value={kind} onChange={(e) => setKind(e.target.value as PartKind | "")}><option value="">No lo sé</option><option value="original">Original</option><option value="alternativo">Alternativo</option></Select>
            <Input label="Válida hasta" type="date" value={until} onChange={(e) => setUntil(e.target.value)} />
          </div>
        </details>
        <Button type="submit" size="lg">Guardar cotización</Button>
      </form>
    </Dialog>
  );
}
