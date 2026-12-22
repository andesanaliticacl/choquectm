import type { Metadata } from "next";
import { Emergency } from "@/features/emergency/emergency";

export const metadata: Metadata = { title: "Quedé en pana" };

export default function Page() {
  return <Emergency />;
}
