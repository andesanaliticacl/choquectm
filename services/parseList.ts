import { normalizar } from "@/utils/format";

export interface ParsedLine { nombre: string; cantidad: number }

/** Una pieza por línea. Acepta viñetas y cantidades: "2 x Bisagra", "- Capó", "Radiador x2". */
export function parseList(text: string): ParsedLine[] {
  const found = new Map<string, ParsedLine>();
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.replace(/^\s*(?:[-*•·]|\d+[.)])\s*/, "").trim();
    let cantidad = 1;
    const before = line.match(/^(\d{1,2})\s*(?:x\s+|x(?=\D)|\s)\s*(.+)$/i);
    const after = line.match(/^(.+?)\s+x\s*(\d{1,2})$/i);
    if (before) { cantidad = Number(before[1]); line = before[2]; }
    else if (after) { line = after[1]; cantidad = Number(after[2]); }
    line = line.trim().replace(/[,;.]+$/, "");
    if (line.length < 2) continue;
    found.set(normalizar(line), { nombre: line, cantidad: Math.max(1, cantidad) });
  }
  return [...found.values()];
}
