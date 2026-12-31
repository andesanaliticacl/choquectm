/**
 * Productos de Repuestos Coroca tomados de su página en Mercado Libre, con permiso de la tienda.
 * Son precios de Mercado Libre: en el local pueden ser distintos. "antes" es el precio tachado que mostraba la publicación.
 * Al actualizar: cambia la fecha y los precios aquí, y deja el precio anterior en data/historial.ts.
 */
import type { PrecioColaborador } from "@/data/precios-coroca";

export const FECHA_PRECIOS_ML = "2026-12-31";
type Extra = Partial<Pick<PrecioColaborador, "desde" | "hasta" | "agotado" | "original" | "antes">>;
const P = (repuesto: string, precio: number, zona: PrecioColaborador["zona"], marca: string, modelos: string[], url: string, extra: Extra = {}): PrecioColaborador =>
  ({ repuesto, precio, zona, marca, modelos, url, ...extra });

export const PRECIOS_COROCA_ML: PrecioColaborador[] = [
  P("Kit De Filtros Great Wall Deer 2.2", 27982, "Mecánica", "Great Wall", ["Deer"], "https://www.mercadolibre.cl/kit-de-filtros-great-wall-deer-22/up/MLCU79911959?pdp_filters=item_id%3AMLC2145598212", { antes: 29455 }),
  P("Kit De Filtros Great Wall Wingle 5 2.2", 27982, "Mecánica", "Great Wall", ["Wingle 5"], "https://www.mercadolibre.cl/kit-de-filtros-great-wall-wingle-5-22/up/MLCU110510663?pdp_filters=item_id%3AMLC2145573274", { antes: 29455 }),
  P("Kit De Filtros Jac S5 2.0 Originales", 51883, "Mecánica", "JAC", ["S5"], "https://www.mercadolibre.cl/kit-de-filtros-jac-s5-20-originales/up/MLCU3654339113?pdp_filters=item_id%3AMLC1777501143", { antes: 54614, original: true }),
  P("Kit Filtros Foton Midi/truck/cargo 1.3", 22293, "Mecánica", "Foton", ["Midi", "Truck", "Cargo"], "https://www.mercadolibre.cl/kit-filtros-foton-miditruckcargo-13/up/MLCU73620110?pdp_filters=item_id%3AMLC1444765639", { antes: 23467 }),
  P("Kit De Filtros Jac Js6 1.6 Originales", 69236, "Mecánica", "JAC", ["JS6"], "https://www.mercadolibre.cl/kit-de-filtros-jac-js6-16-originales/up/MLCU3664399710?pdp_filters=item_id%3AMLC3393777028", { antes: 72880, original: true }),
  P("Kit Filtros Jac T8 2.0 Diesel", 90662, "Mecánica", "JAC", ["T8"], "https://www.mercadolibre.cl/kit-filtros-jac-t8-20-diesel/up/MLCU4527969113?pdp_filters=item_id%3AMLC2107210665", { antes: 95434 }),
  P("Kit De Filtros Maxus V80", 44563, "Mecánica", "Maxus", ["V80"], "https://www.mercadolibre.cl/kit-de-filtros-maxus-v80/up/MLCU113365448?pdp_filters=item_id%3AMLC2137641822", { antes: 46909 }),
  P("Kit De Filtros Maxus C35 2.0 2021-2025", 44403, "Mecánica", "Maxus", ["C35"], "https://www.mercadolibre.cl/kit-de-filtros-maxus-c35-20-2021-2025/up/MLCU2994352900?pdp_filters=item_id%3AMLC1572566471", { antes: 46740, desde: 2021, hasta: 2025 }),
  P("Kit De Filtros Great Wall Safe 2.2", 27982, "Mecánica", "Great Wall", ["Safe"], "https://www.mercadolibre.cl/kit-de-filtros-great-wall-safe-22/up/MLCU64871330?pdp_filters=item_id%3AMLC2145623746", { antes: 29455 }),
  P("Kit De Filtros Changan Cx70 1.6", 23125, "Mecánica", "Changan", ["CX70"], "https://www.mercadolibre.cl/kit-de-filtros-changan-cx70-16/up/MLCU63011130?pdp_filters=item_id%3AMLC1429276891", { antes: 24343 }),
  P("Aceite para motor Total semi-sintético 10W-40 para auto/camioneta de 1 unidad", 33800, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-para-motor-total-semi-sintetico-10w-40-para-autocamioneta-de-1-unidad/p/MLC22386055?pdp_filters=item_id%3AMLC2364230756"),
  P("Refrigerante Anticongelante Federal Rojo Al 50/50 3.785 Lt Rojo", 18200, "Enfriamiento", "", [], "https://www.mercadolibre.cl/refrigerante-anticongelante-federal-rojo-al-5050-3785-lt/up/MLCU3439315655?pdp_filters=item_id%3AMLC3176526460"),
  P("Aceite para motor Lubrax semi-sintético 10W-40 para auto/camioneta de 1 unidad", 32500, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-para-motor-lubrax-semi-sintetico-10w-40-para-autocamioneta-de-1-unidad/p/MLC19624242?pdp_filters=item_id%3AMLC2260220110"),
  P("Liquido Refrigerante Lubrax Pc-2 Rosa Chicle", 15600, "Enfriamiento", "", [], "https://www.mercadolibre.cl/liquido-refrigerante-lubrax-pc-2/up/MLCU3941896179?pdp_filters=item_id%3AMLC3951733608"),
  P("Aceite 5w-30 Synthetic Hyundai 6 Lts Becineros Y Diesel", 49400, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-hyundai-5w30-sintetico-6-lts-l200-2007-2023/p/MLC2103077713?pdp_filters=item_id%3AMLC1841393723"),
  P("(par) Liquido Refrigerante Lubrax Pc-2 Verde Claro", 31200, "Enfriamiento", "", [], "https://www.mercadolibre.cl/par-liquido-refrigerante-lubrax-pc-2/up/MLCU3955264554?pdp_filters=item_id%3AMLC1952669395"),
  P("Aceite Stp 5w-30 Quantum Synthetic Advance Gasoline/diesel", 44200, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-stp-5w-30-quantum-synthetic-advance-gasolinediesel/up/MLCU3796658394?pdp_filters=item_id%3AMLC1857879055"),
  P("Refrigerante Anticongelante Verde Federal Al 50/50 3.785 Lt Verde", 18200, "Enfriamiento", "", [], "https://www.mercadolibre.cl/refrigerante-anticongelante-verde-federal-al-5050-3785-lt/up/MLCU3413515978?pdp_filters=item_id%3AMLC1692751951"),
  P("Aceite Para Transmision 75w90 Gl5 Hyundai 1lt", 9750, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-para-transmision-75w90-gl5-hyundai-1lt/p/MLC51343488?pdp_filters=item_id%3AMLC1871548215"),
  P("Grasa Litio Lubrax AUTOLITH 2 500g Autos Camionetas", 7800, "Mecánica", "", [], "https://www.mercadolibre.cl/grasa-litio-lubrax-autolith-2-500g-autos-camionetas/p/MLC26515404?pdp_filters=item_id%3AMLC2883473864"),
  P("Liquido De Freno Dot 4 500 Cc", 10400, "Mecánica", "", [], "https://www.mercadolibre.cl/liquido-de-freno-dot-4-500-cc/p/MLC24733483?pdp_filters=item_id%3AMLC4831739706"),
  P("Liquido Frenos Dot 3 500ml Bosch", 9100, "Mecánica", "", [], "https://www.mercadolibre.cl/liquido-frenos-dot-3-500ml-bosch/p/MLC58471181?pdp_filters=item_id%3AMLC4831739696"),
  P("Aceite 80w-90 Vistony Gear Oil Gl5 3 Litros", 29252, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-80w-90-vistony-gear-oil-gl5-3-litros/up/MLCU2610784967?pdp_filters=item_id%3AMLC1542144389"),
  P("Aceite 80w-90 Vistony Gear Oil Gl5", 9750, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-80w-90-vistony-gear-oil-gl5/up/MLCU2615422268?pdp_filters=item_id%3AMLC1542143463"),
  P("Aceite Atf Dexron Iii Hyundai Xteer 1 Lt", 9100, "Mecánica", "", [], "https://www.mercadolibre.cl/aceite-atf-dexron-iii-hyundai-xteer-1-lt/up/MLCU3820966097?pdp_filters=item_id%3AMLC1871507301"),
  P("Grasa Multiproposito Roja Litio Lubrax 500 Gramos", 7800, "Mecánica", "", [], "https://www.mercadolibre.cl/grasa-multiproposito-roja-litio-lubrax-500-gramos/up/MLCU3151111653?pdp_filters=item_id%3AMLC2884311652"),
  P("Liquido De Frenos Bosch Dot 3 500 Ml (pack 2)", 18199, "Mecánica", "", [], "https://www.mercadolibre.cl/liquido-de-frenos-bosch-dot-3-500-ml-pack-2/up/MLCU3047068569?pdp_filters=item_id%3AMLC2852910336"),
  P("Liquido Frenos 0.2 Lt Dot 4 Bosch", 5850, "Mecánica", "", [], "https://www.mercadolibre.cl/liquido-frenos-02-lt-dot-4-bosch/up/MLCU3907803772?pdp_filters=item_id%3AMLC3873583212"),
  P("Pastillas Chery Tiggo 3 1.5 2020 Al 2023", 25935, "Mecánica", "Chery", ["Tiggo 3"], "https://www.mercadolibre.cl/pastillas-chery-tiggo-3-15-2020-al-2023/p/MLC2090839028?pdp_filters=item_id%3AMLC1465609279", { antes: 27300, desde: 2020, hasta: 2023 }),
  P("Discos Freno Dongfeng Cargo Van 1.3 (par)", 65191, "Mecánica", "Dongfeng", ["Cargo Van"], "https://www.mercadolibre.cl/discos-freno-dongfeng-cargo-van-13-par/up/MLCU3418941341?pdp_filters=item_id%3AMLC1698117329"),
  P("Balatas Y Tambores Foton Midi Truck 1.3 T3 2021 Al 2023", 96328, "Mecánica", "Foton", ["Midi", "Truck", "T3"], "https://www.mercadolibre.cl/balatas-y-tambores-foton-midi-truck-13-t3-2021-al-2023/up/MLCU3624437195?pdp_filters=item_id%3AMLC1766243083", { antes: 101398, desde: 2021, hasta: 2023 }),
  P("Balatas De Frenos Trasero Maxus T60 2.0 / 2.8", 32264, "Mecánica", "Maxus", ["T60"], "https://www.mercadolibre.cl/balatas-de-frenos-trasero-maxus-t60-20-28/up/MLCU115212766?pdp_filters=item_id%3AMLC2133675348"),
  P("Pastillas Chery Arrizo 3 1.5 2018-2021", 20995, "Mecánica", "Chery", ["Arrizo 3"], "https://www.mercadolibre.cl/pastillas-chery-arrizo-3-15-2018-2021/up/MLCU391054637?pdp_filters=item_id%3AMLC1496196825", { antes: 22100, desde: 2018, hasta: 2021 }),
  P("Radiador Agua Haval 2 1.5 Elite Automatica", 74100, "Enfriamiento", "Haval", ["H2"], "https://www.mercadolibre.cl/radiador-agua-haval-2-15-elite-automatica/up/MLCU3460255780?pdp_filters=item_id%3AMLC1710700733", { antes: 78000 }),
  P("Radiador Calefacción - Jac S2/s3", 52907, "Enfriamiento", "JAC", ["S2", "S3"], "https://www.mercadolibre.cl/radiador-calefaccion-jac-s2s3/up/MLCU67141004?pdp_filters=item_id%3AMLC1371602071", { antes: 55692 }),
  P("Radiador Calefaccion Great Wall Deer 2.2", 32164, "Enfriamiento", "Great Wall", ["Deer"], "https://www.mercadolibre.cl/radiador-calefaccion-great-wall-deer-22/up/MLCU4384690179?pdp_filters=item_id%3AMLC4223751186", { antes: 33857 }),
  P("Radiador Agua Chery Iq 1.1", 65455, "Enfriamiento", "Chery", ["IQ"], "https://www.mercadolibre.cl/radiador-agua-chery-iq-11/up/MLCU68116433?pdp_filters=item_id%3AMLC1524680650", { antes: 68900 }),
  P("Radiador Agua Haval Deluxe 2016 Al 2021 Automatica", 74100, "Enfriamiento", "Haval", [], "https://www.mercadolibre.cl/radiador-agua-haval-deluxe-2016-al-2021-automatica/up/MLCU3453537013?pdp_filters=item_id%3AMLC1710779191", { antes: 78000, desde: 2016, hasta: 2021 }),
  P("Radiador Agua Jac S3 1.5 Marca Aqbp", 81510, "Enfriamiento", "JAC", ["S3"], "https://www.mercadolibre.cl/radiador-agua-jac-s3-15-marca-aqbp/up/MLCU3886067993?pdp_filters=item_id%3AMLC3854813476", { antes: 85800 }),
  P("Radiador Jac Refine 1.9 Aqbp", 101270, "Enfriamiento", "JAC", ["Refine"], "https://www.mercadolibre.cl/radiador-jac-refine-19-aqbp/up/MLCU3884062957?pdp_filters=item_id%3AMLC1917606479", { antes: 106600 }),
  P("Radiador Calefaccion Great Wall Safe 2.2", 32164, "Enfriamiento", "Great Wall", ["Safe"], "https://www.mercadolibre.cl/radiador-calefaccion-great-wall-safe-22/up/MLCU4399152847?pdp_filters=item_id%3AMLC4229052150", { antes: 33857 }),
  P("Radiador Calefaccion Great Wall Wingle 5 2.0", 40147, "Enfriamiento", "Great Wall", ["Wingle 5"], "https://www.mercadolibre.cl/radiador-calefaccion-great-wall-wingle-5-20/up/MLCU4407947414?pdp_filters=item_id%3AMLC4223649770", { antes: 42261 }),
  P("Radiador Calefaccion Great Wall Socool 2.2", 32164, "Enfriamiento", "Great Wall", ["Socool"], "https://www.mercadolibre.cl/radiador-calefaccion-great-wall-socool-22/up/MLCU4422713558?pdp_filters=item_id%3AMLC4229051934", { antes: 33857 }),
  P("Amortiguadores Delanteros Faw T80 Mamutt 2015 Al 2021 Par", 93600, "Dirección", "FAW", ["T80"], "https://www.mercadolibre.cl/amortiguadores-delanteros-faw-t80-mamutt-2015-al-2021-par/up/MLCU3842175073?pdp_filters=item_id%3AMLC3768636902", { desde: 2015, hasta: 2021 }),
];
