import type { Metadata } from "next";
import { OrderDone } from "@/features/cart/order-done";

export const metadata: Metadata = { title: "Pedido de demostración" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <OrderDone id={(await params).id} />;
}
