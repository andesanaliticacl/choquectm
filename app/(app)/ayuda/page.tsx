import type { Metadata } from "next";
import { Icon, type IconName } from "@/components/brand/art";
import { FullLogo } from "@/components/brand/logo";
import { PartnerLogo } from "@/components/brand/partner-logo";
import { Card, PartnerBadge } from "@/components/ui/bits";
import { CRASH_CHECKLIST, KEY_DATES } from "@/features/emergency/content";
import { HAS_DATABASE } from "@/config/data";
import { ContactCard } from "@/features/partners/contact-card";
import { seedStores } from "@/mock/seed";

export const metadata: Metadata = { title: "¿Cómo funciona?" };

const STEPS: { icon: IconName; title: string }[] = [
  { icon: "garage", title: "Guarda tu auto" },
  { icon: "etiqueta", title: "Compara precios" },
  { icon: "bandera", title: "Compra y recibe" },
];

const Question = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <details className="rounded-2xl border-2 border-line bg-surface p-4 open:border-black">
    <summary className="min-h-8 font-display text-xl font-normal">{title}</summary>
    <div className="mt-3">{children}</div>
  </details>
);

export default function HelpPage() {
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="grid justify-items-center gap-4 text-center"><FullLogo className="w-52" /><h1 className="text-3xl">¿Cómo funciona?</h1></div>
      <ol className="grid grid-cols-3 gap-3 text-center">
        {STEPS.map((s, i) => <li key={s.title} className="grid justify-items-center gap-2 font-bold leading-tight"><Icon name={s.icon} className="size-16" />{i + 1}. {s.title}</li>)}
      </ol>
      <div className="grid gap-3">
        <Question title="¿Cómo sé si una pieza sirve?">
          <p>Comparamos año, fase, motor y lado con tu auto. Verde: sirve. Ámbar: confirma antes. Rojo: no calza.</p>
        </Question>
        <Question title="¿Cómo calculan el ahorro?">
          <p>Sumamos tus piezas en su opción más cara y le restamos la mejor combinación. Siempre las mismas piezas y con IVA.</p>
        </Question>
        <Question title="¿Qué hago si choqué?">
          <ol className="grid list-decimal gap-2 pl-6 marker:font-bold">{CRASH_CHECKLIST.map((t) => <li key={t}>{t}</li>)}</ol>
        </Question>
        <Question title="Fechas clave de tu auto">
          <dl className="grid gap-3">{KEY_DATES.map((d) => <div key={d.name}><dt className="font-bold">{d.name}</dt><dd>{d.when}</dd></div>)}</dl>
        </Question>
        <Question title="¿Por qué existimos?">
          <p>Nuestro fundador chocó su Renault Symbol 2018 sin seguro. Llamó a tiendas que no contestaban y armó en papel la compra más barata.</p>
          <p className="mt-2 font-bold">Caso real: ahorró $57.900 en 12 repuestos.</p>
        </Question>
        <Question title="¿Quiénes son los partners?">
          <ul className="grid gap-3">{seedStores.filter((s) => s.isPartner).map((s) => <li key={s.id} className="flex items-center gap-3 font-bold"><PartnerLogo storeId={s.id} name="" className="size-20 shrink-0" /><span className="grid gap-1">{s.name}<span><PartnerBadge /></span></span></li>)}</ul>
        </Question>
        {HAS_DATABASE && (
          <Question title="¿Qué datos míos guardan?">
            <p>Solo lo que escribes: tu auto, tu carro, tus recordatorios y tu perfil. Los usamos para mostrarte lo que le sirve a tu auto, y no los ve otro usuario.</p>
            <p className="mt-2">Puedes borrarlos cuando quieras en tu perfil.</p>
          </Question>
        )}
        <Question title="¿Puedo devolver una pieza?"><p>Política de devolución: por definir.</p></Question>
      </div>
      <ContactCard />
      <Card className="text-center"><p>Versión de demostración. No se cobra nada.</p></Card>
    </div>
  );
}
