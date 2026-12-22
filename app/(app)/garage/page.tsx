import type { Metadata } from "next";
import { Garage } from "@/features/garage/garage";

export const metadata: Metadata = { title: "Mi Garage" };

export default function Page() {
  return <Garage />;
}
