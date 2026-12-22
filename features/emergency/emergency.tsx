"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BatteryWarning, CarFront, ClipboardList, LocateFixed, MessageCircle, Phone, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/bits";
import { useApp } from "@/contexts/app-state";
import { TEMPLATES } from "@/mock/seed";
import { vehicleLine, whatsappUrl } from "@/services/messages";
import { CRASH_CHECKLIST } from "./content";

type Case = "choque" | "falla" | "pinchazo";
type Screen = "estado" | "heridos" | "que" | Case;

const CASES: Record<Case, { label: string; icon: typeof Wrench; request: string; checklist: string[] }> = {
  choque: { label: "Choque", icon: CarFront, request: "Tuve un choque", checklist: CRASH_CHECKLIST },
  falla: { label: "Falla mecánica", icon: Wrench, request: "Mi auto tuvo una falla mecánica", checklist: [
    "Enciende las luces intermitentes y sal de la vía si puedes.", "Ponte el chaleco reflectante antes de bajar.", "Pon los triángulos a una distancia segura.",
    "Si sale humo o está muy caliente, apaga el motor y no abras el capó.", "Anota las luces que se encendieron en el tablero."] },
  pinchazo: { label: "Pinchazo o batería", icon: BatteryWarning, request: "Quedé detenido por un pinchazo o la batería", checklist: [
    "Enciende las luces intermitentes y busca un lugar plano y seguro.", "Ponte el chaleco reflectante antes de bajar.", "Pon los triángulos a una distancia segura.",
    "Pinchazo: revisa si tienes rueda de repuesto, gata y llave.", "Batería: revisa si quedaron luces encendidas y pide un puente a alguien que sepa."] },
};

function CallButtons() {
  return (
    <div className="grid gap-3">
      <Button asChild variant="danger" className="min-h-20 text-xl"><a href="tel:131"><Phone aria-hidden />Llamar al 131, ambulancia</a></Button>
      <Button asChild variant="secondary" className="min-h-20 text-xl"><a href="tel:133"><Phone aria-hidden />Llamar al 133, Carabineros</a></Button>
    </div>
  );
}

function CaseScreen({ type }: { type: Case }) {
  const { vehicle, addParts } = useApp();
  const [location, setLocation] = useState<{ state: "idle" | "loading" | "error" } | { state: "ok"; url: string }>({ state: "idle" });
  const info = CASES[type];
  const text = [`Hola, necesito una grúa. ${info.request}.`, vehicle && `Auto: ${vehicleLine(vehicle)}.`, location.state === "ok" && `Mi ubicación: ${location.url}`].filter(Boolean).join("\n");
  const locate = () => {
    if (!navigator.geolocation) return setLocation({ state: "error" });
    setLocation({ state: "loading" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setLocation({ state: "ok", url: `https://maps.google.com/?q=${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}` }),
      () => setLocation({ state: "error" }), { enableHighAccuracy: true, timeout: 10_000 });
  };
  return (
    <div className="grid gap-5">
      <Card featured className="grid gap-3">
        <h2 className="text-2xl">Pide una grúa</h2>
        <p>El mensaje ya lleva los datos de tu auto. Envíalo a tu seguro o a la grúa que conozcas. Nuestra grúa partner está por confirmar.</p>
        <Button variant="secondary" onClick={locate} disabled={location.state === "loading" || location.state === "ok"}><LocateFixed aria-hidden />
          <span aria-live="polite">{{ idle: "Agregar mi ubicación", loading: "Buscando tu ubicación…", ok: "Ubicación agregada", error: "Reintentar ubicación" }[location.state]}</span></Button>
        {location.state === "error" && <p role="alert" className="font-semibold">No pudimos obtener tu ubicación. Puedes escribirla en el mensaje.</p>}
        <Button asChild size="lg"><a href={whatsappUrl(text)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Pedir grúa por WhatsApp</a></Button>
      </Card>
      <Card><h2 className="mb-3 text-2xl">Qué hacer ahora</h2>
        <ul className="grid gap-1">{info.checklist.map((t) => <li key={t}><label className="flex min-h-12 cursor-pointer items-center gap-3"><input type="checkbox" className="size-6 shrink-0 accent-black" />{t}</label></li>)}</ul>
        {type !== "choque" && <p className="mt-3">Si hay peligro, llama al <a href="tel:133" className="font-bold underline">133</a>.</p>}
      </Card>
      {type === "choque" && (
        <Card><h2 className="text-2xl">Cuando estés listo, arma tu lista de repuestos</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">{TEMPLATES.slice(0, 2).map((t) => <Button key={t.id} asChild variant="secondary"><Link href="/compras" onClick={() => addParts(t.partIds)}><ClipboardList aria-hidden />{t.name}</Link></Button>)}</div></Card>
      )}
      {type === "falla" && <Button asChild variant="secondary"><Link href="/tienda?tab=servicios"><Wrench aria-hidden />Ver taller</Link></Button>}
    </div>
  );
}

export function Emergency() {
  const [screen, setScreen] = useState<Screen>("estado");
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [screen]);
  const title = { estado: "¿Estás bien?", heridos: "Pide ayuda ahora", que: "¿Qué pasó?" }[screen as string] ?? CASES[screen as Case].label;
  return (
    <div className="mx-auto grid max-w-xl gap-5">
      {screen !== "estado" && <Button variant="ghost" className="justify-self-start px-0" onClick={() => setScreen(screen === "que" || screen === "heridos" ? "estado" : "que")}><ArrowLeft aria-hidden />Volver</Button>}
      <h1 ref={heading} tabIndex={-1} className="text-4xl outline-none">{title}</h1>
      {screen === "estado" && (
        <>
          <p className="text-lg">Respira. Primero las personas, después el auto.</p>
          <Button className="min-h-20 text-xl" onClick={() => setScreen("que")}>Sí, estamos bien</Button>
          <Button variant="danger" className="min-h-20 text-xl" onClick={() => setScreen("heridos")}>Hay personas heridas</Button>
        </>
      )}
      {screen === "heridos" && (
        <>
          <CallButtons />
          <Notice>No muevas a las personas heridas, salvo que haya peligro inmediato, como fuego.</Notice>
          <Button variant="secondary" onClick={() => setScreen("choque")}>Ya pedí ayuda, continuar</Button>
        </>
      )}
      {screen === "que" && (Object.keys(CASES) as Case[]).map((c) => {
        const Icon = CASES[c].icon;
        return <Button key={c} variant="secondary" className="min-h-20 justify-start gap-4 text-xl [&_svg]:size-8" onClick={() => setScreen(c)}><Icon aria-hidden />{CASES[c].label}</Button>;
      })}
      {screen in CASES && <CaseScreen type={screen as Case} />}
    </div>
  );
}
