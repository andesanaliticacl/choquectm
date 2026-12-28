/* eslint-disable @next/next/no-img-element */
/** Doctor Panita: la cara del logo de ChoqueCTM. */
export default function Mascot({ size = 96, className = "" }: { size?: number; className?: string }) {
  return <img src="/logo-cara.png" width={size} height={size} alt="Doctor Panita, el autito amarillo de ChoqueCTM" className={`shrink-0 ${className}`} />;
}
