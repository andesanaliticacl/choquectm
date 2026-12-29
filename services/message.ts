import type { ListItem, Vehicle } from "@/types";
export function storeMessage(v: Vehicle, items: ListItem[]) {
  const lista = items.map((i) => `- ${i.cantidad} x ${i.nombre}${i.lado && !i.nombre.toLowerCase().includes(i.lado.toLowerCase().slice(0, 6)) ? ` (lado ${i.lado.toLowerCase()})` : ""}${i.opcional ? " [opcional]" : ""}`).join("\n");
  const auto = [[v.marca, v.modelo, v.version, v.anio].filter(Boolean).join(" "), v.fase, v.motor && `motor ${v.motor}`, v.patente && `patente ${v.patente}`, v.vin && `VIN ${v.vin}`].filter(Boolean).join(", ");
  return `Hola, quiero cotizar repuestos para:
${auto}

${lista}

¿Me pueden indicar stock, despacho, código de cada pieza y precio con IVA incluido? ¡Gracias!`;
}
