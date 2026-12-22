"use client";
import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { formatCLP } from "@/utils/money";

const COLORS = ["#ffc503", "#1b1713", "#1f6f78", "#fffcf3", "#c8321f"];

/** Confeti de papel. Se dibuja una vez y no aparece con movimiento reducido. */
export function Confetti() {
  if (useReducedMotion()) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 44 }, (_, i) => (
        <motion.span key={i} className="absolute top-0"
          style={{ left: `${(i * 37) % 100}%`, width: 8 + (i % 3) * 3, height: 14 + (i % 3) * 3, background: COLORS[i % COLORS.length] }}
          initial={{ y: "-5vh", opacity: 1 }} animate={{ y: "105vh", x: ((i % 7) - 3) * 18, rotate: 180 + i * 20, opacity: [1, 1, 0] }}
          transition={{ duration: 1.8 + (i % 5) * 0.35, delay: (i % 11) * 0.09, ease: "linear" }} />
      ))}
    </div>
  );
}

/** Monto que sube contando. Los lectores de pantalla reciben solo el valor final. */
export function CountUp({ amount, className }: { amount: number; className?: string }) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const controls = animate(0, amount, { duration: 1.4, ease: "easeOut", onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [amount, reduced]);
  return (
    <span className={className}>
      <span aria-hidden className="price">{formatCLP(reduced ? amount : value)}</span>
      <span className="sr-only">{formatCLP(amount)}</span>
    </span>
  );
}
