/**
 * Precios reales anteriores, para el gráfico y la proyección. Cada vez que se actualiza un precio, el viejo se anota aquí:
 *   { partId: "coroca-termostato-foton-midi-1-3", storeId: "coroca", price: 16100, date: "2026-12-16" },
 * El precio vigente se agrega solo. Con 6 meses de datos aparece la proyección. No inventes puntos.
 */
export const HISTORIAL_REAL: { partId: string; storeId: string; price: number; date: string }[] = [];
