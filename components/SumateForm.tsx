"use client";
import { useState } from "react";
import { Copy, Mail, MessageCircle } from "lucide-react";
import { CONTACTO, NEGOCIO_WHATSAPP, waLink } from "@/config";
import { copyText } from "@/components/ui";
import { mensajeSumate, TIPOS_SUMATE, validarSumate, type Sumate, type TipoSumate } from "@/services/sumate";

const POR_WHATSAPP = !!NEGOCIO_WHATSAPP;
const asunto = (r: Sumate) => `Quiero estar en ChoqueCTM: ${r.negocio.trim()}`;
const mailto = (r: Sumate, t: string) => `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto(r))}&body=${encodeURIComponent(t)}`;
const gmail = (r: Sumate, t: string) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACTO.email)}&su=${encodeURIComponent(asunto(r))}&body=${encodeURIComponent(t)}`;
const enviar = (r: Sumate, t: string) => (POR_WHATSAPP ? waLink(t) : mailto(r, t));

export default function SumateForm({ tipo, ofrece = "" }: { tipo: TipoSumate; ofrece?: string }) {
  const [d, setD] = useState<Sumate>({ tipo, negocio: "", nombre: "", telefono: "", correo: "", instagram: "", comuna: "", ofrece });
  const [err, setErr] = useState<ReturnType<typeof validarSumate>>({});
  const [listo, setListo] = useState("");
  const [copiado, setCopiado] = useState(false);
  const campo = (k: Exclude<keyof Sumate, "tipo">, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="label">{label}</span>
      <input name={k} className="input" value={d[k]} aria-invalid={!!err[k]} {...extra}
        onChange={(e) => { setD({ ...d, [k]: e.target.value }); setErr({ ...err, [k]: undefined }); setListo(""); }} />
      {err[k] && <span className="mt-1 block text-sm font-bold text-alerta-600">{err[k]}</span>}
    </label>
  );
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validarSumate(d);
    setErr(found);
    const primero = Object.keys(found)[0];
    if (primero) return e.currentTarget.querySelector<HTMLInputElement>(`[name="${primero}"]`)?.focus();
    const t = mensajeSumate(d);
    setListo(t);
    window.open(enviar(d, t), POR_WHATSAPP ? "_blank" : "_self", "noopener,noreferrer");
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="h1">Suma tu negocio a ChoqueCTM</h1>
      <p className="mb-4 text-petroleo-600">Estamos en marcha blanca. Déjanos tus datos y te contactamos para mostrarte aquí.</p>
      <a className="btn-primary mb-4 w-full" target="_blank" rel="noreferrer" href={waLink("Hola, quiero sumar mi negocio a ChoqueCTM. ¿Conversamos los términos?")}><MessageCircle size={18} />Conversemos por WhatsApp: {CONTACTO.whatsapp}</a>
      <p className="mb-2 font-semibold">O deja tus datos aquí:</p>
      <form noValidate onSubmit={submit} className="card space-y-3">
        <fieldset>
          <legend className="label">¿Qué quieres sumar?</legend>
          <div className="flex flex-wrap gap-2">
            {TIPOS_SUMATE.map((t) => <button type="button" key={t.value} aria-pressed={d.tipo === t.value} onClick={() => setD({ ...d, tipo: t.value })} className={d.tipo === t.value ? "btn-dark" : "btn-soft"}>{t.label}</button>)}
          </div>
        </fieldset>
        {campo("negocio", "Nombre del negocio", { autoComplete: "organization", maxLength: 80 })}
        {campo("nombre", "Tu nombre", { autoComplete: "name", maxLength: 80 })}
        {campo("telefono", "WhatsApp o teléfono", { type: "tel", autoComplete: "tel", maxLength: 20 })}
        {campo("ofrece", "¿Qué ofreces?", { placeholder: "Ejemplo: repuestos chinos, grúa 24 horas", maxLength: 200 })}
        {campo("instagram", "Instagram (opcional)", { placeholder: "@tunegocio", autoCapitalize: "none", spellCheck: false, maxLength: 80 })}
        {campo("correo", "Correo (opcional)", { type: "email", autoComplete: "email", maxLength: 120 })}
        {campo("comuna", "Comuna (opcional)", { maxLength: 60 })}
        <button className="btn-primary w-full">{POR_WHATSAPP ? <><MessageCircle size={16} />Enviar por WhatsApp</> : <><Mail size={16} />Enviar por correo</>}</button>
        <p className="text-xs text-petroleo-600">Se abre {POR_WHATSAPP ? "WhatsApp" : "tu correo"} con tus datos escritos. Tú lo envías. Esta página no guarda tus datos.</p>
        <div aria-live="polite">
          {listo && (
            <div className="space-y-2 rounded bg-ambar-100 p-3 text-sm">
              <p><b>Falta un paso:</b> presiona enviar en {POR_WHATSAPP ? "WhatsApp" : "tu correo"}. ¿No se abrió nada?</p>
              <div className="flex flex-wrap gap-2">
                <a className="btn-soft" href={gmail(d, listo)} target="_blank" rel="noreferrer"><Mail size={16} />Abrir en Gmail</a>
                <button type="button" className="btn-soft" onClick={async () => setCopiado(await copyText(listo))}><Copy size={16} />{copiado ? "Copiado" : "Copiar mis datos"}</button>
              </div>
            </div>
          )}
        </div>
      </form>
      {CONTACTO.instagram && <p className="mt-3 text-center text-sm">También puedes escribirnos en Instagram: <a className="font-bold underline" target="_blank" rel="noreferrer" href={`https://instagram.com/${CONTACTO.instagram}`}>@{CONTACTO.instagram}</a></p>}
    </div>
  );
}
