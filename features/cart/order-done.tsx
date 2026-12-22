"use client";
import { useState } from "react";
import Link from "next/link";
import { Share2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { CopyButton } from "@/components/copy-button";
import { CountUp, Confetti } from "@/components/celebration";
import { EmptyState } from "@/components/empty-state";
import { Mascot } from "@/components/brand/art";
import { Button } from "@/components/ui/button";
import { Card, DemoBadge } from "@/components/ui/bits";
import { useApp } from "@/contexts/app-state";
import { vehicleLine } from "@/services/messages";
import { completos, formatCLP } from "@/utils/money";
import { shareText } from "@/utils/share";

const DELIVERY = { taller: "Despacho a tu taller", casa: "Despacho a tu casa", retiro: "Retiro en tienda" };
const SHARE = { shared: "Compartido", copied: "Mensaje copiado", cancelled: "Compartir mi ahorro", failed: "No se pudo compartir" };

export function OrderDone({ id }: { id: string }) {
  const { orders, stores, vehicles } = useApp();
  const reduced = useReducedMotion();
  const [share, setShare] = useState<keyof typeof SHARE>("cancelled");
  const order = orders.find((o) => o.id === id);
  if (!order) return <EmptyState title="No encontramos este pedido."><p>Es una demostración: los pedidos se borran al recargar la página.</p><Button asChild><Link href="/compras">Ir a Mis compras</Link></Button></EmptyState>;

  const vehicle = vehicles.find((v) => v.id === order.vehicleId);
  const storeName = (sid: string) => stores.find((s) => s.id === sid)?.name ?? "";
  const storeIds = [...new Set(order.lines.map((l) => l.storeId))];
  const n = completos(order.savings);
  const mechanicList = [
    `Repuestos para ${vehicle ? vehicleLine(vehicle) : "mi auto"}`,
    ...storeIds.flatMap((sid) => ["", `${storeName(sid)}:`, ...order.lines.filter((l) => l.storeId === sid).map((l) => `- ${l.quantity} x ${l.partName}${l.code && !l.code.startsWith("DEMO") ? ` (${l.code})` : ""}`)]),
  ].join("\n");

  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <Confetti />
      <div className="grid justify-items-center gap-3 text-center">
        <motion.div animate={reduced ? undefined : { y: [0, -18, 0] }} transition={{ duration: 0.5, repeat: 5 }}><Mascot className="w-36" /></motion.div>
        <p className="font-script text-3xl text-red-text">¡Misión cumplida!</p>
        <h1 className="text-3xl">Listo, panita. Ya sabes dónde comprar y cuánto gastar.</h1>
        <DemoBadge>Pedido de demostración creado</DemoBadge>
      </div>
      {order.savings > 0 && (
        <Card featured className="bg-yellow text-center">
          <p className="text-lg font-bold">Te ahorraste</p>
          <CountUp amount={order.savings} className="font-display text-6xl leading-tight" />
          {n > 0 && <p className="text-lg font-semibold">Eso son como {n} {n === 1 ? "completo" : "completos"} 🌭</p>}
        </Card>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {order.savings > 0 && <Button size="lg" onClick={async () => setShare(await shareText(`Me ahorré ${formatCLP(order.savings)} con ChoqueCTM`))}><Share2 aria-hidden /><span aria-live="polite">{SHARE[share]}</span></Button>}
        <CopyButton text={mechanicList}>Copiar lista para el mecánico</CopyButton>
      </div>
      <Card>
        <h2 className="text-xl">Resumen</h2>
        <p>{DELIVERY[order.delivery]}{order.delivery === "taller" && vehicle && `: ${vehicle.workshop}`}</p>
        <ul className="mt-3 divide-y-2 divide-line">
          {order.lines.map((l) => <li key={l.partId} className="flex justify-between gap-4 py-2"><span>{l.quantity > 1 && `${l.quantity} × `}{l.partName}<span className="block text-muted">{storeName(l.storeId)}</span></span><span className="price">{formatCLP(l.unitPrice * l.quantity)}</span></li>)}
        </ul>
        <p className="mt-2 flex justify-between gap-4 border-t-2 border-black pt-3 text-lg font-bold"><span>Total con IVA</span><span className="price">{formatCLP(order.total)}</span></p>
      </Card>
      <Button asChild variant="ghost"><Link href="/">Volver al inicio</Link></Button>
    </div>
  );
}
