import type { Metadata } from "next";
import { PartnerForm } from "@/features/partners/partner-form";
import { PARTNER_KINDS, SERVICE_OFFERS } from "@/services/partner-request";

export const metadata: Metadata = { title: "Suma tu negocio", description: "Agrega tu servicio, tienda o marca a ChoqueCTM." };

export default async function Page({ searchParams }: { searchParams: Promise<{ tipo?: string | string[]; servicio?: string | string[] }> }) {
  const { tipo, servicio } = await searchParams;
  const kind = PARTNER_KINDS.find((k) => k.value === tipo)?.value ?? "servicio";
  const offer = kind === "servicio" && typeof servicio === "string" && Object.hasOwn(SERVICE_OFFERS, servicio) ? SERVICE_OFFERS[servicio] : undefined;
  return <PartnerForm key={`${kind}-${offer}`} kind={kind} offer={offer} />;
}
