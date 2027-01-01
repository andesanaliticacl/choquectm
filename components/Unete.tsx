import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import { CONTACTO, waLink } from "@/config";

const GANAS = ["Tu propia página, con tus fotos y servicios", "Botón directo a tu WhatsApp", "Te ven personas que ya buscan arreglar su auto"];

/** Invitación a sumarse, con el WhatsApp de ChoqueCTM para conversar los términos. */
export default function Unete({ titulo = "¿Tienes un negocio automotriz?", que = "mi negocio", sumate = "/sumate" }: { titulo?: string; que?: string; sumate?: string }) {
  return (
    <section aria-label={titulo} className="rounded-lg border-2 border-ambar-400 bg-carta p-5 sm:p-7">
      <h2 className="h2">{titulo}</h2>
      <p className="mt-1 text-lg">Súmate a ChoqueCTM y aparece aquí.</p>
      <ul className="mt-3 space-y-2">{GANAS.map((g) => <li key={g} className="flex gap-2"><Check size={22} className="shrink-0 text-ambar-500" />{g}</li>)}</ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a className="btn-primary w-full sm:w-auto" target="_blank" rel="noreferrer" href={waLink(`Hola, quiero sumar ${que} a ChoqueCTM. ¿Conversamos los términos?`)}><MessageCircle size={18} />Conversemos por WhatsApp</a>
        <Link className="btn-soft w-full sm:w-auto" href={sumate}>Dejar mis datos</Link>
      </div>
      <p className="mt-3 text-petroleo-600">WhatsApp de ChoqueCTM: <b className="whitespace-nowrap">{CONTACTO.whatsapp}</b></p>
    </section>
  );
}
