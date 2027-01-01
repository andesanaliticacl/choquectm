export const SERVICIOS = [
  { id: "grua", nombre: "Grúa", texto: "Te quedaste en pana: pide que te vayan a buscar.", destino: "¿A dónde llevamos el auto?" },
  { id: "traslado", nombre: "Traslado de repuestos", texto: "Retiramos en la tienda y lo llevamos a tu casa o taller.", destino: "¿Dónde entregamos?" },
  { id: "lavado", nombre: "Lavado de auto", texto: "Agenda un lavado para tu auto.", destino: "" },
] as const;

/** Lo que muestran los menús. El taller tiene su propia página porque ya se puede elegir uno. */
export const MENU_SERVICIOS = [{ href: "/servicios/taller", nombre: "Taller mecánico" }, ...SERVICIOS.map((s) => ({ href: `/servicios/${s.id}`, nombre: s.nombre }))];
