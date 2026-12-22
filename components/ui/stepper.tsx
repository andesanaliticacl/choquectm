import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

/** `current` parte en 0. Los pasos anteriores con `href` son enlaces. */
export function Stepper({ steps, current }: { steps: { label: string; href?: string }[]; current: number }) {
  return (
    <ol aria-label="Progreso" className="mb-6 grid auto-cols-fr grid-flow-col gap-2">
      {steps.map((s, i) => {
        const content = (
          <>
            <span className={cn("mb-1.5 block h-3 border-2 border-black", i <= current ? "bg-yellow" : "bg-surface")} />
            <span className="flex items-center gap-1">
              {i < current ? <Check className="size-5 text-green-text" aria-label="Listo:" /> : `${i + 1}.`} {s.label}
            </span>
          </>
        );
        return (
          <li key={s.label} aria-current={i === current ? "step" : undefined} className={cn(i === current ? "font-extrabold" : "font-medium text-muted")}>
            {i < current && s.href ? <Link href={s.href} className="block min-h-12">{content}</Link> : content}
          </li>
        );
      })}
    </ol>
  );
}
