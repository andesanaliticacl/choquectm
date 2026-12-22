import Image from "next/image";
import { cn } from "@/utils/cn";

/** El nombre como en el cartel del logo: inclinado, con CTM sobre amarillo. */
export const Wordmark = ({ className }: { className?: string }) => (
  <span className={cn("inline-flex -skew-x-6 items-center text-2xl font-extrabold leading-none tracking-tight", className)}>
    Choque<span className="ml-0.5 rounded-md border-2 border-black bg-yellow px-1 pt-0.5">CTM</span>
  </span>
);

/** Solo el autito, sin el cartel. */
export const Isotipo = ({ size = 40, className, priority }: { size?: number; className?: string; priority?: boolean }) => (
  <Image src="/brand/isotipo.svg" alt="" width={size} height={Math.round(size * 0.77)} className={className} priority={priority} unoptimized />
);

/** El logo original completo. */
export const FullLogo = ({ className }: { className?: string }) => (
  <Image src="/brand/logo.webp" alt="ChoqueCTM" width={458} height={422} className={className} priority />
);
