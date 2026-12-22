import type { Metadata } from "next";
import { NeedsVehicle } from "@/components/app-shell";
import { Reminders } from "@/features/reminders/reminders";

export const metadata: Metadata = { title: "Recordatorios" };

export default function Page() {
  return <NeedsVehicle><Reminders /></NeedsVehicle>;
}
