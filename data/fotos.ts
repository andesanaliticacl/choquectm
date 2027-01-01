/**
 * Fotos reales de los productos, por id de repuesto (el mismo de /repuesto/<id>).
 * Solo fotos propias o que la tienda autorizó: "de" dice de quién es y se muestra en la ficha.
 * El archivo va en public/productos/. Sin foto se usa el dibujo referencial.
 */
export interface Foto { src: string; de: string }
/** Bajadas el 2027-01-01 de las publicaciones de la tienda, con su permiso. Una foto puede servir a varios productos si la tienda usa la misma. */
const ML = "publicación de Repuestos Coroca en Mercado Libre";
export const FOTOS: Record<string, Foto> = {
  "coroca-ml--par-liquido-refrigerante-lubrax-pc-2-verde-claro": { src: "/productos/par-liquido-refrigerante-lubrax-pc-2-verde-claro.webp", de: ML },
  "coroca-ml-aceite-5w-30-synthetic-hyundai-6-lts-becineros-y-diesel": { src: "/productos/aceite-5w-30-synthetic-hyundai-6-lts-becineros-y-diesel.webp", de: ML },
  "coroca-ml-aceite-80w-90-vistony-gear-oil-gl5-3-litros": { src: "/productos/aceite-80w-90-vistony-gear-oil-gl5-3-litros.webp", de: ML },
  "coroca-ml-aceite-80w-90-vistony-gear-oil-gl5": { src: "/productos/aceite-80w-90-vistony-gear-oil-gl5.webp", de: ML },
  "coroca-ml-aceite-atf-dexron-iii-hyundai-xteer-1-lt": { src: "/productos/aceite-atf-dexron-iii-hyundai-xteer-1-lt.webp", de: ML },
  "coroca-ml-aceite-para-motor-lubrax-semi-sintetico-10w-40-para-auto-camioneta-de-1-unidad": { src: "/productos/aceite-para-motor-lubrax-semi-sintetico-10w-40-para-auto-camioneta-de-1-unidad.webp", de: ML },
  "coroca-ml-aceite-para-motor-total-semi-sintetico-10w-40-para-auto-camioneta-de-1-unidad": { src: "/productos/aceite-para-motor-total-semi-sintetico-10w-40-para-auto-camioneta-de-1-unidad.webp", de: ML },
  "coroca-ml-aceite-para-transmision-75w90-gl5-hyundai-1lt": { src: "/productos/aceite-para-transmision-75w90-gl5-hyundai-1lt.webp", de: ML },
  "coroca-ml-aceite-stp-5w-30-quantum-synthetic-advance-gasoline-diesel": { src: "/productos/aceite-stp-5w-30-quantum-synthetic-advance-gasoline-diesel.webp", de: ML },
  "coroca-ml-amortiguadores-delanteros-faw-t80-mamutt-2015-al-2021-par": { src: "/productos/amortiguadores-delanteros-faw-t80-mamutt-2015-al-2021-par.webp", de: ML },
  "coroca-ml-balatas-de-frenos-trasero-maxus-t60-2-0-2-8": { src: "/productos/balatas-de-frenos-trasero-maxus-t60-2-0-2-8.webp", de: ML },
  "coroca-ml-balatas-y-tambores-foton-midi-truck-1-3-t3-2021-al-2023": { src: "/productos/balatas-y-tambores-foton-midi-truck-1-3-t3-2021-al-2023.webp", de: ML },
  "coroca-ml-discos-freno-dongfeng-cargo-van-1-3-par-": { src: "/productos/discos-freno-dongfeng-cargo-van-1-3-par.webp", de: ML },
  "coroca-ml-grasa-litio-lubrax-autolith-2-500g-autos-camionetas": { src: "/productos/grasa-litio-lubrax-autolith-2-500g-autos-camionetas.webp", de: ML },
  "coroca-ml-grasa-multiproposito-roja-litio-lubrax-500-gramos": { src: "/productos/grasa-multiproposito-roja-litio-lubrax-500-gramos.webp", de: ML },
  "coroca-ml-kit-de-filtros-changan-cx70-1-6": { src: "/productos/kit-de-filtros-changan-cx70-1-6.webp", de: ML },
  "coroca-ml-kit-de-filtros-great-wall-deer-2-2": { src: "/productos/kit-de-filtros-great-wall-deer-2-2.webp", de: ML },
  "coroca-ml-kit-de-filtros-great-wall-safe-2-2": { src: "/productos/kit-de-filtros-great-wall-deer-2-2.webp", de: ML },
  "coroca-ml-kit-de-filtros-great-wall-wingle-5-2-2": { src: "/productos/kit-de-filtros-great-wall-deer-2-2.webp", de: ML },
  "coroca-ml-kit-de-filtros-jac-js6-1-6-originales": { src: "/productos/kit-de-filtros-jac-js6-1-6-originales.webp", de: ML },
  "coroca-ml-kit-de-filtros-jac-s5-2-0-originales": { src: "/productos/kit-de-filtros-jac-s5-2-0-originales.webp", de: ML },
  "coroca-ml-kit-de-filtros-maxus-c35-2-0-2021-2025": { src: "/productos/kit-de-filtros-maxus-c35-2-0-2021-2025.webp", de: ML },
  "coroca-ml-kit-de-filtros-maxus-v80": { src: "/productos/kit-de-filtros-maxus-v80.webp", de: ML },
  "coroca-ml-kit-filtros-foton-midi-truck-cargo-1-3": { src: "/productos/kit-filtros-foton-midi-truck-cargo-1-3.webp", de: ML },
  "coroca-ml-kit-filtros-jac-t8-2-0-diesel": { src: "/productos/kit-filtros-jac-t8-2-0-diesel.webp", de: ML },
  "coroca-ml-liquido-de-freno-dot-4-500-cc": { src: "/productos/liquido-de-freno-dot-4-500-cc.webp", de: ML },
  "coroca-ml-liquido-de-frenos-bosch-dot-3-500-ml-pack-2-": { src: "/productos/liquido-de-frenos-bosch-dot-3-500-ml-pack-2.webp", de: ML },
  "coroca-ml-liquido-frenos-0-2-lt-dot-4-bosch": { src: "/productos/liquido-frenos-0-2-lt-dot-4-bosch.webp", de: ML },
  "coroca-ml-liquido-frenos-dot-3-500ml-bosch": { src: "/productos/liquido-frenos-dot-3-500ml-bosch.webp", de: ML },
  "coroca-ml-liquido-refrigerante-lubrax-pc-2-rosa-chicle": { src: "/productos/liquido-refrigerante-lubrax-pc-2-rosa-chicle.webp", de: ML },
  "coroca-ml-pastillas-chery-arrizo-3-1-5-2018-2021": { src: "/productos/pastillas-chery-arrizo-3-1-5-2018-2021.webp", de: ML },
  "coroca-ml-pastillas-chery-tiggo-3-1-5-2020-al-2023": { src: "/productos/pastillas-chery-tiggo-3-1-5-2020-al-2023.webp", de: ML },
  "coroca-ml-radiador-agua-chery-iq-1-1": { src: "/productos/radiador-agua-chery-iq-1-1.webp", de: ML },
  "coroca-ml-radiador-agua-haval-2-1-5-elite-automatica": { src: "/productos/radiador-agua-haval-2-1-5-elite-automatica.webp", de: ML },
  "coroca-ml-radiador-agua-haval-deluxe-2016-al-2021-automatica": { src: "/productos/radiador-agua-haval-deluxe-2016-al-2021-automatica.webp", de: ML },
  "coroca-ml-radiador-agua-jac-s3-1-5-marca-aqbp": { src: "/productos/radiador-agua-jac-s3-1-5-marca-aqbp.webp", de: ML },
  "coroca-ml-radiador-calefaccion-great-wall-deer-2-2": { src: "/productos/radiador-calefaccion-great-wall-deer-2-2.webp", de: ML },
  "coroca-ml-radiador-calefaccion-great-wall-safe-2-2": { src: "/productos/radiador-calefaccion-great-wall-deer-2-2.webp", de: ML },
  "coroca-ml-radiador-calefaccion-great-wall-socool-2-2": { src: "/productos/radiador-calefaccion-great-wall-deer-2-2.webp", de: ML },
  "coroca-ml-radiador-calefaccion-great-wall-wingle-5-2-0": { src: "/productos/radiador-calefaccion-great-wall-wingle-5-2-0.webp", de: ML },
  "coroca-ml-radiador-calefaccion-jac-s2-s3": { src: "/productos/radiador-calefaccion-jac-s2-s3.webp", de: ML },
  "coroca-ml-radiador-jac-refine-1-9-aqbp": { src: "/productos/radiador-jac-refine-1-9-aqbp.webp", de: ML },
  "coroca-ml-refrigerante-anticongelante-federal-rojo-al-50-50-3-785-lt-rojo": { src: "/productos/refrigerante-anticongelante-federal-rojo-al-50-50-3-785-lt-rojo.webp", de: ML },
  "coroca-ml-refrigerante-anticongelante-verde-federal-al-50-50-3-785-lt-verde": { src: "/productos/refrigerante-anticongelante-verde-federal-al-50-50-3-785-lt-verde.webp", de: ML },
};
