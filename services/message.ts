import type { ListItem, Vehicle } from "@/types";
export function storeMessage(v: Vehicle, items: ListItem[]) {
  const lista = items.map((i) => `- ${i.cantidad} x ${i.nombre}${i.lado && !i.nombre.toLowerCase().includes(i.lado.toLowerCase().slice(0, 6)) ? ` (lado ${i.lado.toLowerCase()})` : ""}${i.opcional ? " [opcional]" : ""}`).join("\n");
  return `Hola, quiero cotizar repuestos para:
${v.marca} ${v.modelo} ${v.version} ${v.anio}, ${v.fase}, motor ${v.motor}, patente ${v.patente}${v.vin ? `, VIN ${v.vin}` : ""}

${lista}

¿Me pueden indicar stock, despacho, código de cada pieza y precio con IVA incluido? ¡Gracias!`;
}
