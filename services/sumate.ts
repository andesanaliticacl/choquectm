/** Formulario "Súmate": valida y arma el mensaje. La página no guarda los datos. */
export const TIPOS_SUMATE = [
  { value: "tienda", label: "Tienda de repuestos" },
  { value: "servicio", label: "Servicio (grúa, lavado, taller…)" },
  { value: "colaboracion", label: "Otra colaboración" },
] as const;
export type TipoSumate = (typeof TIPOS_SUMATE)[number]["value"];
export interface Sumate { tipo: TipoSumate; negocio: string; nombre: string; telefono: string; correo: string; instagram: string; comuna: string; ofrece: string }

/** Acepta @usuario, usuario o el enlace completo. */
export const usuarioInstagram = (raw: string) =>
  raw.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");

export function validarSumate(r: Sumate): Partial<Record<keyof Sumate, string>> {
  const e: Partial<Record<keyof Sumate, string>> = {};
  if (!r.negocio.trim()) e.negocio = "Escribe el nombre de tu negocio.";
  if (!r.nombre.trim()) e.nombre = "Escribe tu nombre.";
  const n = r.telefono.replace(/\D/g, "").length;
  if (n < 8 || n > 15) e.telefono = "Escribe un teléfono completo. Ejemplo: 9 1234 5678.";
  if (r.correo.trim() && !/^\S+@\S+\.\S+$/.test(r.correo.trim())) e.correo = "Revisa el correo. Ejemplo: hola@tunegocio.cl.";
  if (r.instagram.trim() && !/^[\w.]{1,30}$/.test(usuarioInstagram(r.instagram))) e.instagram = "Revisa el usuario. Ejemplo: @tunegocio.";
  if (!r.ofrece.trim()) e.ofrece = "Cuéntanos qué ofreces.";
  return e;
}

export function mensajeSumate(r: Sumate): string {
  const ig = usuarioInstagram(r.instagram);
  return [
    "Hola, quiero estar en ChoqueCTM.", "",
    `Tipo: ${TIPOS_SUMATE.find((t) => t.value === r.tipo)!.label}`,
    `Negocio: ${r.negocio.trim()}`,
    `Contacto: ${r.nombre.trim()}`,
    `Teléfono: ${r.telefono.trim()}`,
    ...(r.correo.trim() ? [`Correo: ${r.correo.trim()}`] : []),
    ...(ig ? [`Instagram: https://instagram.com/${ig}`] : []),
    ...(r.comuna.trim() ? [`Comuna: ${r.comuna.trim()}`] : []),
    `Ofrezco: ${r.ofrece.trim()}`,
  ].join("\n");
}
