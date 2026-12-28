import type { Vehicle } from "@/types";
import { CarDrawing } from "./CarDrawing";

export { CarDrawing };

/** Foto del usuario si la subió; si no, un dibujo según el tipo de carrocería. */
export default function CarImage({ vehicle, className = "" }: { vehicle: Vehicle; className?: string }) {
  const alt = `${vehicle.marca} ${vehicle.modelo} ${vehicle.anio}`;
  // eslint-disable-next-line @next/next/no-img-element
  if (vehicle.foto) return <img src={vehicle.foto} alt={alt} className={`h-36 w-full rounded-xl object-cover ${className}`} />;
  return (
    <figure className={`rounded-xl bg-gradient-to-b from-slate-50 to-slate-200 p-2 ${className}`}>
      <CarDrawing tipo={vehicle.tipo} color={vehicle.color} className="mx-auto h-32 w-full" />
      <figcaption className="text-center text-[11px] text-slate-500">Dibujo referencial de {alt}</figcaption>
    </figure>
  );
}
