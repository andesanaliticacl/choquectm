export const PARTNER_KINDS = [
  { value: "servicio", label: "Servicio" },
  { value: "marca", label: "Tienda o marca" },
  { value: "colaboracion", label: "Colaboración" },
] as const;
/** Para quien llega desde un servicio que falta: el formulario parte con eso escrito. */
export const SERVICE_OFFERS: Record<string, string> = { limpieza: "Limpieza de autos", grua: "Servicio de grúa" };
export type PartnerKind = (typeof PARTNER_KINDS)[number]["value"];
export interface PartnerRequest { kind: PartnerKind; business: string; person: string; phone: string; email: string; instagram: string; city: string; offer: string }

/** Acepta @usuario, usuario o el enlace completo. */
export const instagramUser = (raw: string) =>
  raw.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");

export function validatePartnerRequest(r: PartnerRequest): Partial<Record<keyof PartnerRequest, string>> {
  const errors: Partial<Record<keyof PartnerRequest, string>> = {};
  if (!r.business.trim()) errors.business = "Escribe el nombre de tu negocio.";
  if (!r.person.trim()) errors.person = "Escribe tu nombre.";
  const digits = r.phone.replace(/\D/g, "").length;
  if (digits < 8 || digits > 15) errors.phone = "Escribe un teléfono completo. Ejemplo: 9 1234 5678.";
  if (r.email.trim() && !/^\S+@\S+\.\S+$/.test(r.email.trim())) errors.email = "Revisa el correo. Ejemplo: hola@tunegocio.cl.";
  if (r.instagram.trim() && !/^[\w.]{1,30}$/.test(instagramUser(r.instagram))) errors.instagram = "Revisa el usuario. Ejemplo: @tunegocio.";
  if (!r.offer.trim()) errors.offer = "Cuéntanos qué ofreces.";
  return errors;
}

export function partnerRequestMessage(r: PartnerRequest): string {
  const ig = instagramUser(r.instagram);
  return [
    "Hola, quiero estar en ChoqueCTM.", "",
    `Tipo: ${PARTNER_KINDS.find((k) => k.value === r.kind)!.label}`,
    `Negocio: ${r.business.trim()}`,
    `Contacto: ${r.person.trim()}`,
    `Teléfono: ${r.phone.trim()}`,
    ...(r.email.trim() ? [`Correo: ${r.email.trim()}`] : []),
    ...(ig ? [`Instagram: https://instagram.com/${ig}`] : []),
    ...(r.city.trim() ? [`Comuna: ${r.city.trim()}`] : []),
    `Ofrezco: ${r.offer.trim()}`,
  ].join("\n");
}
