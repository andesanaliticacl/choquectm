import Link from "next/link";
import { Phone } from "lucide-react";

export const metadata = { title: "¿Chocaste? Qué hacer · ChoqueCTM" };

const PASOS = [
  "Enciende las luces intermitentes y ponte en un lugar seguro.",
  "Si hay heridos, llama al 131 (ambulancia) y al 133 (Carabineros).",
  "Saca fotos de los autos, las patentes y la calle.",
  "Anota nombre, RUT, teléfono, patente y seguro del otro conductor.",
  "No firmes nada donde aceptes la culpa.",
  "Deja constancia en Carabineros y avisa a tu seguro, si tienes.",
];
const FECHAS = [
  ["Permiso de circulación", "Normalmente vence el 31 de marzo."],
  ["SOAP (seguro obligatorio)", "Se renueva junto con el permiso de circulación."],
  ["Revisión técnica", "La fecha aparece en tu último certificado."],
  ["Mantención", "Cada cierta cantidad de kilómetros, según el manual de tu auto."],
];

export default function Emergencia() {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div><h1 className="h1">¿Chocaste? Tranquilo, panita</h1><p className="text-petroleo-600">Lo primero es que estés bien. Después vemos el auto.</p></div>
      <div className="grid grid-cols-2 gap-2">
        <a href="tel:131" className="btn-primary !bg-alerta-600 !text-white"><Phone size={16} />Ambulancia 131</a>
        <a href="tel:133" className="btn-dark"><Phone size={16} />Carabineros 133</a>
      </div>
      <section className="card">
        <h2 className="mb-2 font-extrabold">Qué hacer, paso a paso</h2>
        <ol className="space-y-2">
          {PASOS.map((p, i) => <li key={p} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-ambar-400 text-sm font-black text-neutral-900">{i + 1}</span><span>{p}</span></li>)}
        </ol>
      </section>
      <section className="card">
        <h2 className="mb-2 font-extrabold">Y después</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <Link href="/servicios/grua" className="btn-soft">🚚 Pedir grúa</Link>
          <Link href="/buscar" className="btn-soft">🔧 Buscar repuestos</Link>
        </div>
      </section>
      <section className="card">
        <h2 className="mb-2 font-extrabold">Fechas clave de tu auto</h2>
        <ul className="divide-y divide-petroleo-50">{FECHAS.map(([n, w]) => <li key={n} className="py-2"><b>{n}</b><span className="block text-sm text-petroleo-600">{w}</span></li>)}</ul>
      </section>
    </div>
  );
}
