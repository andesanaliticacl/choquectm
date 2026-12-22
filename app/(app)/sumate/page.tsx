import type { Metadata } from "next";
import { PartnerForm } from "@/features/partners/partner-form";
import { PARTNER_KINDS } from "@/services/partner-request";

export const metadata: Metadata = { title: "Suma tu negocio", description: "Agrega tu servicio, tienda o marca a ChoqueCTM." };

export default async function Page({ searchParams }: { searchParams: Promise<{ tipo?: string | string[] }> }) {
  const { tipo } = await searchParams;
  const kind = PARTNER_KINDS.find((k) => k.value === tipo)?.value ?? "servicio";
  return <PartnerForm key={kind} kind={kind} />;
}
