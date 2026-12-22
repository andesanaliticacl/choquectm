import type { Metadata } from "next";
import { PartDetail } from "@/features/store/part-detail";

export const metadata: Metadata = { title: "Repuesto" };

export default async function Page({ params }: { params: Promise<{ partId: string }> }) {
  return <PartDetail partId={(await params).partId} />;
}
