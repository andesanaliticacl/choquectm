/** Función pura: regresión lineal sobre los últimos 6 meses. */
export interface Estimate { meses: number; precio: number; min: number; max: number }
export interface Forecast { tendencia: "Subiendo" | "Bajando" | "Estable"; actual: number; pendiente: number; estimados: Estimate[]; promedio6: number }

const r10 = (n: number) => Math.round(n / 10) * 10;

export function monthlySeries<T extends { date: string; price: number }>(points: T[]): T[] {
  const byMonth = new Map<string, T>();
  [...points].sort((a, b) => a.date.localeCompare(b.date)).forEach((p) => byMonth.set(p.date.slice(0, 7), p));
  return [...byMonth.values()];
}

export function forecast(points: { date: string; price: number }[], horizons = [1, 3]): Forecast | null {
  const serie = monthlySeries(points);
  if (serie.length < 6) return null;
  const last = serie.slice(-6);
  const y = last.map((p) => p.price);
  const n = y.length;
  const mx = (n - 1) / 2;
  const my = y.reduce((a, b) => a + b, 0) / n;
  // x = meses reales, para que un mes sin dato no deforme la pendiente
  const monthIndex = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7));
  const x = last.map((p) => monthIndex(p.date) - monthIndex(last[0].date));
  const xm = x.reduce((a, b) => a + b, 0) / n || mx;
  const pendiente = x.reduce((s, xi, i) => s + (xi - xm) * (y[i] - my), 0) / x.reduce((s, xi) => s + (xi - xm) ** 2, 0);
  const mae = x.reduce((s, xi, i) => s + Math.abs(y[i] - (my + pendiente * (xi - xm))), 0) / n;
  const actual = y[n - 1];
  const margen = Math.max(mae, actual * 0.02);
  const rel = pendiente / actual;
  return {
    actual, pendiente, promedio6: r10(my),
    tendencia: rel > 0.005 ? "Subiendo" : rel < -0.005 ? "Bajando" : "Estable",
    estimados: horizons.map((h) => {
      const c = actual + pendiente * h, d = margen * Math.sqrt(h);
      return { meses: h, precio: r10(c), min: r10(c - d), max: r10(c + d) };
    }),
  };
}
