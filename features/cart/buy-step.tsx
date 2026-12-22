"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MapPin, Phone } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, Notice, PartnerBadge } from "@/components/ui/bits";
import { Segmented } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import { validityText } from "@/features/comparator/offer-meta";
import { telUrl } from "@/services/messages";
import type { DeliveryMode } from "@/types";
import { today } from "@/utils/dates";
import { formatCLP } from "@/utils/money";
import { playSuccess } from "@/utils/sound";
import { PurchaseSteps } from "./purchase-steps";

export function BuyStep() {
  const { result, stores, vehicle, preferences, createOrder } = useApp();
  const router = useRouter();
  const [delivery, setDelivery] = useState<DeliveryMode>(preferences.delivery);
  const [leaving, setLeaving] = useState(false);
  const { best, savings, withShipping, toVerify, pending } = result!;
  const ship = delivery !== "retiro";

  if (leaving) return <p role="status" className="py-16 text-center font-bold">Creando tu pedido…</p>;
  if (!best.lines.length) {
    return (
      <>
        <PurchaseSteps current={2} />
        <EmptyState title="Aún no hay piezas listas para comprar."><Button asChild><Link href="/compras">Ir a mi lista</Link></Button></EmptyState>
      </>
    );
  }

  const needsCar = best.lines.filter((l) => l.part.size === "necesita-auto");
  const bulky = best.lines.filter((l) => l.part.size === "voluminosa");
  const total = ship && withShipping ? withShipping.total : best.total;
  const over = preferences.maxBudget !== undefined && total > preferences.maxBudget ? total - preferences.maxBudget : 0;
  const left = toVerify.length + pending.length;

  return (
    <>
      <PurchaseSteps current={2} />
      <h1 className="mb-5 text-3xl">Revisa tu compra</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-5">
          {best.storeIds.map((id) => {
            const store = stores.find((s) => s.id === id)!;
            const lines = best.lines.filter((l) => l.store.id === id);
            const validity = [...new Set(lines.flatMap((l) => validityText(l.offer, today())?.text ?? []))];
            return (
              <Card key={id}>
                <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-2xl">{store.name}</h2>{store.isPartner && <PartnerBadge />}</div>
                <ul className="mt-2 grid gap-1 [&_svg]:size-5 [&_svg]:shrink-0">
                  <li className="flex items-center gap-2"><MapPin aria-hidden />{store.address ?? "Dirección por confirmar"}</li>
                  <li className="flex items-center gap-2"><Phone aria-hidden />{store.phone ? <a href={telUrl(store.phone)} className="flex min-h-12 items-center font-bold underline underline-offset-4">{store.phone}</a> : "Teléfono por confirmar"}</li>
                  <li className="flex items-center gap-2"><Clock aria-hidden />{store.hours ?? "Horario por confirmar"}</li>
                </ul>
                <ul className="mt-3 divide-y-2 divide-line border-y-2 border-line">
                  {lines.map((l) => (
                    <li key={l.offer.id} className="flex justify-between gap-4 py-2">
                      <span>{l.quantity > 1 && `${l.quantity} × `}{l.part.name}{l.offer.code && <span className="block text-muted">{l.offer.isDemo ? "Oferta de demostración" : l.offer.code}</span>}</span>
                      <span className="price">{formatCLP(l.total)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex justify-between gap-4 text-lg font-bold"><span>Subtotal</span><span className="price">{formatCLP(lines.reduce((a, l) => a + l.total, 0))}</span></p>
                <p className="text-muted">Vigencia: {validity.length ? `${validity.join(". ")}.` : "por confirmar con la tienda."}</p>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-5 lg:sticky lg:top-24">
          <Segmented stacked label="¿Cómo lo recibes?" value={delivery} onChange={setDelivery} options={[
            { value: "taller", label: <>Despacho a mi taller<span className="block font-medium">{vehicle!.workshop}</span></> },
            { value: "casa", label: "Despacho a mi casa" },
            { value: "retiro", label: "Retiro en tienda" },
          ]} />
          <div aria-live="polite" className="grid gap-3 empty:hidden">
            {!ship && needsCar.length > 0 && <Notice>{needsCar.some((l) => l.part.id === "capo") ? "El capó no cabe en la micro, panita." : "Hay piezas que necesitan auto."} Te conviene el despacho o un Uber XL.</Notice>}
            {!ship && !needsCar.length && bulky.length > 0 && <Notice>Llevas piezas voluminosas: {bulky.map((l) => l.part.name.toLowerCase()).join(", ")}. Ve en auto.</Notice>}
          </div>
          {over > 0 && <Notice>Te pasas {formatCLP(over)} de tu presupuesto de {formatCLP(preferences.maxBudget!)}.</Notice>}
          <Card featured className="grid gap-2">
            <p className="flex justify-between gap-4"><span>Piezas</span><span className="price">{formatCLP(best.total)}</span></p>
            {ship && <p className="flex justify-between gap-4"><span>Despacho</span><span className="font-bold">{withShipping ? formatCLP(withShipping.shipping) : "Por cotizar"}</span></p>}
            {savings > 0 && <p className="flex justify-between gap-4 font-bold text-green-text"><span>Tu ahorro</span><span className="price">{formatCLP(savings)}</span></p>}
            <p className="mt-1 flex items-baseline justify-between gap-4 border-t-2 border-black pt-3 text-lg font-bold"><span>Total</span><span className="price text-3xl">{formatCLP(total)}</span></p>
            <p className="text-muted">Con IVA incluido{ship && !withShipping && ". Falta sumar el despacho"}.</p>
            {left > 0 && <p>No incluye {left === 1 ? "1 pieza" : `${left} piezas`} por verificar o cotizar.</p>}
            <Button size="lg" className="mt-2" onClick={() => {
              setLeaving(true);
              const id = createOrder(delivery);
              if (preferences.sounds) playSuccess();
              router.push(`/compras/listo/${id}`);
            }}>Confirmar pedido</Button>
            <p className="text-muted">Es una demostración: no se cobra nada ni se avisa a las tiendas.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
