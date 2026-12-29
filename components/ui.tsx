"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { Compat } from "@/types";
import Mascot from "./Mascot";

export function CompatBadge({ estado }: { estado: Compat }) {
  const map = {
    verde: ["bg-ahorro-50 text-ahorro-600", CheckCircle2, "Compatible"],
    amarillo: ["bg-ambar-100 text-ambar-700", AlertTriangle, "Por verificar"],
    rojo: ["bg-alerta-50 text-alerta-600", XCircle, "Incompatible"],
  } as const;
  const [cls, Icon, text] = map[estado];
  return <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold ${cls}`}><Icon size={16} />{text}</span>;
}
export const DemoTag = () => <span className="rounded border border-petroleo-100 px-2 py-0.5 text-petroleo-600">Datos de ejemplo</span>;

export function Header({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="h1">{title}</h1>{sub && <p className="text-sm text-petroleo-600">{sub}</p>}</div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
export function Empty({ text, href, cta }: { text: string; href?: string; cta?: string }) {
  return (
    <div className="card flex flex-col items-center gap-3 py-10 text-center">
      <Mascot size={96} /><p className="max-w-sm text-lg font-semibold">{text}</p>
      {href && <Link href={href} className="btn-primary">{cta}</Link>}
    </div>
  );
}
export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
