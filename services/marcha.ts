/** Días que quedan de marcha blanca y avance (0 a 100). */
export function marchaBlanca(inicio: string, meses: number, hoy = new Date()) {
  const [y, m, d] = inicio.split("-").map(Number);
  const desde = Date.UTC(y, m - 1, d), hasta = Date.UTC(y, m - 1 + meses, d);
  const ahora = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const dias = Math.max(0, Math.ceil((hasta - ahora) / 864e5));
  const avance = Math.min(100, Math.max(0, Math.round(((ahora - desde) / (hasta - desde)) * 100)));
  return { dias, avance, termina: new Date(hasta + 12 * 36e5).toISOString() };
}
