import PartDrawing from "@/components/PartDrawing";
import { FOTOS } from "@/data/fotos";

/** Foto real del producto; si todavía no hay, el dibujo del tipo de pieza. */
export default function ProductImage({ id, nombre, className = "" }: { id: string; nombre: string; className?: string }) {
  const foto = FOTOS[id];
  // eslint-disable-next-line @next/next/no-img-element
  return foto ? <img src={foto.src} alt={nombre} loading="lazy" className={`object-contain ${className}`} /> : <PartDrawing nombre={nombre} className={className} />;
}
