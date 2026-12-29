/**
 * Fotos reales de los productos, por id de repuesto (el mismo de /repuesto/<id>).
 * Solo fotos propias o que la tienda autorizó: "de" dice de quién es y se muestra en la ficha.
 * El archivo va en public/productos/. Sin foto se usa el dibujo referencial.
 */
export interface Foto { src: string; de: string }
export const FOTOS: Record<string, Foto> = {
  // "custom-termostato-foton-midi-1-3": { src: "/productos/termostato-foton-midi-1-3.jpg", de: "Repuestos Coroca" },
};
