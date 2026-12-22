"use client";
import { useRouter } from "next/navigation";
import { CarFront, LogOut, Square } from "lucide-react";
import { Card } from "@/components/ui/bits";
import { Button } from "@/components/ui/button";
import { useDemo, type Mode } from "@/contexts/app-state";

/** Aviso en cada pantalla: los datos de ejemplo nunca se muestran como reales. */
export function DemoBar() {
  const { mode, setMode } = useDemo();
  if (mode === "real") return null;
  return (
    <div role="status" className="-mt-3 mb-9 flex items-center justify-between gap-2 rounded-xl border-2 border-dashed border-black bg-surface py-1 pl-3 pr-1 lg:mb-6">
      <p className="font-bold">Demostración<span className="sr-only sm:not-sr-only">{mode === "llena" ? ": datos de ejemplo" : ": página vacía"}</span></p>
      <div className="flex shrink-0 gap-1">
        <Button variant="secondary" className="px-3" onClick={() => setMode(mode === "llena" ? "vacia" : "llena")}>{mode === "llena" ? "Ver vacía" : "Ver llena"}</Button>
        <Button variant="ghost" className="px-3" onClick={() => setMode("real")}>Salir</Button>
      </div>
    </div>
  );
}

export function DemoPage() {
  const { mode, setMode } = useDemo();
  const router = useRouter();
  const open = (next: Mode) => { setMode(next); router.push("/"); };
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">Modo demostración</h1>
      <p>Para mostrar la página sin tocar tus datos. Lo que hagas aquí no se guarda y se borra al recargar.</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        <li><Card featured className="grid h-full gap-3"><h2 className="text-2xl">Llena</h2><p>Dos autos, carro con repuestos, un pedido y recordatorios. Todo de ejemplo.</p><Button size="lg" className="mt-auto" onClick={() => open("llena")}><CarFront aria-hidden />Abrir llena</Button></Card></li>
        <li><Card featured className="grid h-full gap-3"><h2 className="text-2xl">Vacía</h2><p>Como la ve un cliente que entra por primera vez.</p><Button size="lg" variant="secondary" className="mt-auto" onClick={() => open("vacia")}><Square aria-hidden />Abrir vacía</Button></Card></li>
      </ul>
      {mode !== "real" && <div><Button variant="ghost" onClick={() => open("real")}><LogOut aria-hidden />Salir de la demostración</Button></div>}
    </div>
  );
}
