import type { Metadata } from "next";
import { DemoPage } from "@/features/demo";

export const metadata: Metadata = { title: "Modo demostración", robots: { index: false } };

export default function Page() {
  return <DemoPage />;
}
