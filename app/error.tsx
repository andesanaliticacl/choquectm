"use client";
import Mascot from "@/components/Mascot";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="card flex flex-col items-center gap-3 py-10"><Mascot size={120} /><p className="font-bold">Ups, quedamos en pana nosotros. Intenta de nuevo.</p><button className="btn-primary" onClick={reset}>Reintentar</button></div>;
}
