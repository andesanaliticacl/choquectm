"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { CAR_BRANDS } from "@/components/brand/car-brands";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/bits";

export function BrandCarousel() {
  const list = useRef<HTMLUListElement>(null);
  const frame = useRef(0);
  const stop = () => cancelAnimationFrame(frame.current);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Desliza de a pocas marcas, partiendo y frenando suave. No usa el scroll del navegador, que salta de golpe si Windows tiene las animaciones apagadas. */
  const move = (direction: 1 | -1) => {
    const el = list.current!;
    const [a, b] = el.children as unknown as HTMLElement[];
    const step = b!.offsetLeft - a!.offsetLeft || 1;
    const count = Math.max(1, Math.floor(el.clientWidth / step / 2));
    const from = el.scrollLeft;
    const to = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, (Math.round(from / step) + direction * count) * step));
    const start = performance.now();
    stop();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 900));
      el.scrollLeft = from + (to - from) * (1 - Math.cos(Math.PI * t)) / 2;
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  return (
    <section>
      <SectionTitle action={<div className="flex gap-2">
        <Button variant="secondary" size="icon" aria-label="Marcas anteriores" onClick={() => move(-1)}><ChevronLeft /></Button>
        <Button variant="secondary" size="icon" aria-label="Más marcas" onClick={() => move(1)}><ChevronRight /></Button>
      </div>}>Marcas</SectionTitle>
      <ul ref={list} onPointerDown={stop} onWheel={stop} tabIndex={0} aria-label="Marcas, desliza para ver más" className="relative -mx-4 flex gap-3 overflow-x-auto px-4 pb-3 pt-1 [scrollbar-width:none]">
        {CAR_BRANDS.map((b) => (
          <li key={b.name} className="shrink-0">
            <Link href={`/tienda?marca=${encodeURIComponent(b.name)}`} className="flex w-28 flex-col items-center gap-2 rounded-2xl border-2 border-black bg-surface px-1 py-3 text-center font-bold transition-colors duration-300 hover:bg-yellow/20 lg:w-32">
              <svg viewBox="0 0 24 24" aria-hidden className="size-14 fill-black"><path d={b.path} /></svg>{b.name}
            </Link>
          </li>
        ))}
        <li className="shrink-0">
          <Link href="/sumate?tipo=marca" className="flex h-full w-28 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black px-1 py-3 text-center font-bold leading-tight transition-colors duration-300 hover:bg-yellow/20 lg:w-32">
            <span className="grid size-11 place-items-center rounded-full border-2 border-black bg-yellow"><Plus aria-hidden /></span>Incluir mi marca
          </Link>
        </li>
      </ul>
    </section>
  );
}
