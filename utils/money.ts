export const VAT_RATE = 0.19;

/** Precio final en CLP enteros. El IVA se suma una sola vez, y solo si el precio era neto. */
export function finalPrice(price: number, priceIncludesVat: boolean): number {
  return priceIncludesVat ? Math.round(price) : Math.round(price * (1 + VAT_RATE));
}

export function formatCLP(amount: number): string {
  const n = Math.round(amount);
  const digits = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${n < 0 ? "-" : ""}$${digits}`;
}

/** "$116.600" o "116600" → 116600. Vacío o inválido → undefined. */
export function parseCLP(text: string): number | undefined {
  const digits = text.replace(/\D/g, "");
  if (!digits) return undefined;
  const n = Number(digits);
  return Number.isSafeInteger(n) ? n : undefined;
}

export const COMPLETO_PRICE = 3000;
export const completos = (savings: number) => Math.floor(savings / COMPLETO_PRICE);
