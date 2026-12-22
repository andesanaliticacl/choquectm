import type { Metadata } from "next";
import { NeedsVehicle } from "@/components/app-shell";
import { BuyStep } from "@/features/cart/buy-step";

export const metadata: Metadata = { title: "Comprar" };

export default function Page() {
  return <NeedsVehicle><BuyStep /></NeedsVehicle>;
}
