import type { Metadata } from "next";
import { NeedsVehicle } from "@/components/app-shell";
import { ListStep } from "@/features/cart/list-step";

export const metadata: Metadata = { title: "Mi lista" };

export default function Page() {
  return <NeedsVehicle><ListStep /></NeedsVehicle>;
}
