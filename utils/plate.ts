/** Mayúsculas, sin guiones, puntos ni espacios. */
export const normalizePlate = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");

const OLD = /^[A-Z]{2}\d{4}$/;
// El formato nuevo no usa vocales ni M, N, Ñ, Q.
const NEW = /^[BCDFGHJKLPRSTVWXYZ]{4}\d{2}$/;

export function isValidPlate(raw: string): boolean {
  const p = normalizePlate(raw);
  return OLD.test(p) || NEW.test(p);
}

/** BBCD32 → "BB-CD 32" · AB1234 → "AB-1234" */
export function formatPlate(raw: string): string {
  const p = normalizePlate(raw);
  if (NEW.test(p)) return `${p.slice(0, 2)}-${p.slice(2, 4)} ${p.slice(4)}`;
  if (OLD.test(p)) return `${p.slice(0, 2)}-${p.slice(2)}`;
  return p;
}
