import Image from "next/image";
import { cn } from "@/utils/cn";

const LOGOS: Record<string, { src: string; width: number; height: number }> = {
  coroca: { src: "/partners/coroca.png", width: 395, height: 170 },
  "garage-re": { src: "/partners/garage-roberto-espinoza.png", width: 225, height: 225 },
};

/** Logo del partner sobre blanco. Si la tienda no tiene logo, no muestra nada. */
export function PartnerLogo({ storeId, name, className }: { storeId: string; name: string; className?: string }) {
  const logo = LOGOS[storeId];
  return logo ? <Image {...logo} alt={name} className={cn("rounded-xl bg-white object-contain", className)} /> : null;
}
