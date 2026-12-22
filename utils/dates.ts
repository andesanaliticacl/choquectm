/** Fechas locales como YYYY-MM-DD, sin horas para evitar saltos de zona horaria. */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const today = () => toISODate(new Date());

const toUTC = (iso: string) => {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export const daysBetween = (from: string, to: string) => Math.round((toUTC(to) - toUTC(from)) / 86_400_000);

export function addYear(iso: string): string {
  const [y = "0", m = "01", d = "01"] = iso.split("-");
  return `${Number(y) + 1}-${m}-${m === "02" && d === "29" ? "28" : d}`;
}

/** Próximo 31 de marzo, incluido hoy. */
export function nextMarch31(from: string): string {
  const year = Number(from.slice(0, 4));
  const candidate = `${year}-03-31`;
  return from <= candidate ? candidate : `${year + 1}-03-31`;
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} de ${MONTHS[(m ?? 1) - 1]} de ${y}`;
}
