import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/brand/art";
import { SectionTitle } from "@/components/ui/bits";
import { CATEGORIES } from "@/mock/seed";
import type { CategoryId } from "@/types";
import { cn } from "@/utils/cn";

const TONE: Record<CategoryId, string> = {
  carroceria: "bg-teal text-white", luces: "bg-yellow", enfriamiento: "bg-sky", frenos: "bg-red-text text-white",
  suspension: "bg-surface", direccion: "bg-yellow", motor: "bg-red-text text-white", filtros: "bg-teal text-white",
};

/** Afiches grandes: las dos primeras categorías ocupan el doble en pantallas anchas. */
export const CategoryGrid = () => (
  <section>
    <SectionTitle>Categorías</SectionTitle>
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {CATEGORIES.map((c, i) => (
        <li key={c.id} className={i < 2 ? "lg:col-span-2" : undefined}>
          <Link href={`/tienda?categoria=${c.id}`} className={cn("enamel group relative flex h-36 overflow-hidden rounded-2xl p-4 text-lg font-extrabold leading-tight sm:h-44 sm:text-xl", TONE[c.id])}>
            <span className="relative z-10">{c.label}<span aria-hidden className="mt-1.5 block h-1 w-9 rounded-full bg-current" /></span>
            <span aria-hidden className={cn("absolute -bottom-10 -right-8 rounded-full bg-[#fff6df]", i < 2 ? "size-32 sm:size-52" : "size-32 sm:size-40")} />
            <Icon name={c.id} className={cn("absolute bottom-2 right-2 transition-transform duration-300 group-hover:scale-105", i < 2 ? "size-18 sm:size-36" : "size-18 sm:size-22")} />
            <ArrowRight aria-hidden className="absolute bottom-4 left-4 size-5" />
          </Link>
        </li>
      ))}
    </ul>
  </section>
);
