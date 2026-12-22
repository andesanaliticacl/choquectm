import { BadgeCheck, CircleCheck, CircleHelp, CircleX, FlaskConical } from "lucide-react";
import type { CompatStatus, PartSize } from "@/types";
import { cn } from "@/utils/cn";
import { formatCLP } from "@/utils/money";

export const Card = ({ featured, className, ...props }: React.ComponentProps<"div"> & { featured?: boolean }) => (
  <div className={cn("relative rounded-2xl bg-surface p-4 sm:p-5", featured ? "border-[3px] border-black shadow-hard" : "border-2 border-black/25", className)} {...props} />
);

export function PriceTag({ amount, reference, className }: { amount: number; reference?: number; className?: string }) {
  return (
    <span className={cn("price text-xl", className)}>
      {reference !== undefined && reference > amount && (
        <del className="mr-2 text-base font-semibold text-muted"><span className="sr-only">Opción más cara: </span>{formatCLP(reference)}</del>
      )}
      {formatCLP(amount)}
    </span>
  );
}

const COMPAT = {
  COMPATIBLE: { label: "Compatible", icon: CircleCheck, className: "bg-green/15 text-green-text" },
  VERIFY: { label: "Por verificar", icon: CircleHelp, className: "bg-amber/20 text-amber-text" },
  INCOMPATIBLE: { label: "No calza", icon: CircleX, className: "bg-red/10 text-red-text" },
};

const chip = "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-bold leading-tight [&_svg]:size-4.5 [&_svg]:shrink-0";

export function CompatBadge({ status }: { status: CompatStatus }) {
  const { label, icon: Icon, className } = COMPAT[status];
  return <span className={cn(chip, className)}><Icon aria-hidden />{label}</span>;
}

export const PartnerBadge = () => <span className={cn(chip, "bg-black text-yellow")}><BadgeCheck aria-hidden />Partner verificado</span>;

export const DemoBadge = ({ children = "Datos de demostración" }: { children?: React.ReactNode }) => (
  <span className={cn(chip, "border border-dashed border-muted font-semibold text-muted")}><FlaskConical aria-hidden />{children}</span>
);

export const SIZE_LABEL: Record<PartSize, string> = {
  pequena: "Pequeña", mediana: "Mediana", voluminosa: "Voluminosa", "necesita-auto": "Necesita auto",
};

export const SectionTitle = ({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) => (
  <div className="mb-3 flex min-h-12 items-center gap-3"><h2 className="text-2xl">{children}</h2><span aria-hidden className="h-[7px] min-w-4 flex-1 border-y-2 border-black/30" />{action}</div>
);

export const Notice = ({ tone = "amber", className, children }: { tone?: "amber" | "red" | "sky" | "green"; className?: string; children: React.ReactNode }) => (
  <div className={cn("rounded-xl border-2 p-3 font-medium", {
    amber: "border-amber bg-amber/10", red: "border-red bg-red/5", sky: "border-sky bg-sky/20", green: "border-green bg-green/10",
  }[tone], className)}>{children}</div>
);

/** Medidor de tablero antiguo. El valor siempre va escrito. */
export function HealthGauge({ value, label }: { value: number; label: string }) {
  const point = (v: number, r: number) => {
    const a = Math.PI * (1 - v / 100);
    return `${(80 + r * Math.cos(a)).toFixed(1)} ${(80 - r * Math.sin(a)).toFixed(1)}`;
  };
  const arc = (from: number, to: number) => `M${point(from, 58)}A58 58 0 0 1 ${point(to, 58)}`;
  return (
    <div className="grid justify-items-center">
      <svg role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} viewBox="0 0 160 94" className="w-52" fill="none">
        <path d="M4 90a76 76 0 0 1 152 0z" fill="var(--ctm-black)" /><path d="M10 86a70 70 0 0 1 140 0z" fill="#fff6df" />
        <path d={arc(0, 38)} stroke="var(--ctm-red)" strokeWidth="11" /><path d={arc(40, 68)} stroke="var(--ctm-amber)" strokeWidth="11" /><path d={arc(70, 100)} stroke="var(--ctm-green)" strokeWidth="11" />
        {[0, 25, 50, 75, 100].map((v) => <path key={v} d={`M${point(v, 48)}L${point(v, 42)}`} stroke="var(--ctm-black)" strokeWidth="2.5" />)}
        <path d={`M80 80L${point(value, 46)}`} stroke="var(--ctm-black)" strokeWidth="5" strokeLinecap="round" /><circle cx="80" cy="80" r="8" fill="var(--ctm-red)" stroke="var(--ctm-black)" strokeWidth="3" />
      </svg>
      <p className="font-bold">{label}: <span className="price text-xl">{value}%</span></p>
    </div>
  );
}
