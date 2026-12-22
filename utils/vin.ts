export const normalizeVin = (raw: string) => raw.toUpperCase().replace(/[\s-]/g, "");

/** 17 caracteres, sin I, O ni Q. */
export const isValidVin = (raw: string) => /^[A-HJ-NPR-Z0-9]{17}$/.test(normalizeVin(raw));

const YEAR_CODES = "ABCDEFGHJKLMNPRSTVWXY123456789";

/**
 * Año modelo sugerido según el carácter 10. El código se repite cada 30 años y no todos
 * los fabricantes lo usan, así que es solo una sugerencia que la persona debe confirmar.
 */
export function suggestYearFromVin(raw: string, currentYear: number): number | undefined {
  if (!isValidVin(raw)) return undefined;
  const index = YEAR_CODES.indexOf(normalizeVin(raw).charAt(9));
  if (index < 0) return undefined;
  let year = 1980 + index;
  while (year + 30 <= currentYear + 1) year += 30;
  return year;
}
