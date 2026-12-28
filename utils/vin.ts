const YEAR_CODES = "ABCDEFGHJKLMNPRSTVWXY123456789";
export function vinError(vin: string): string | null {
  if (!vin) return null;
  if (vin.length !== 17) return `El VIN tiene 17 caracteres (van ${vin.length}).`;
  if (/[IOQ]/i.test(vin)) return "El VIN no usa las letras I, O ni Q.";
  if (!/^[A-HJ-NPR-Z0-9]{17}$/i.test(vin)) return "El VIN solo lleva letras y números.";
  return null;
}
/** Años posibles según el carácter 10. Se repiten cada 30 años: el usuario confirma. */
export function vinYears(vin: string, now = new Date().getFullYear()): number[] {
  if (vinError(vin) || !vin) return [];
  const i = YEAR_CODES.indexOf(vin[9].toUpperCase());
  if (i < 0) return [];
  return [1980 + i, 2010 + i].filter((y) => y <= now + 1);
}
