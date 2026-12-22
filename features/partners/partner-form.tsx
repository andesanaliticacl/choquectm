"use client";
import { useState } from "react";
import { Mail, MessageCircle } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/bits";
import { Input, Segmented } from "@/components/ui/form";
import { CONTACT } from "@/config/contact";
import { mailtoUrl, whatsappUrl } from "@/services/messages";
import { PARTNER_KINDS, partnerRequestMessage, validatePartnerRequest, type PartnerKind, type PartnerRequest } from "@/services/partner-request";
import { ContactCard } from "./contact-card";

const BY_WHATSAPP = !!CONTACT.whatsapp;
const subject = (r: PartnerRequest) => `Quiero estar en ChoqueCTM: ${r.business.trim()}`;
const sendUrl = (r: PartnerRequest, text: string) => BY_WHATSAPP ? whatsappUrl(text, CONTACT.whatsapp) : mailtoUrl(subject(r), text, CONTACT.email);
/** Para quien no tiene una app de correo configurada. */
const gmailUrl = (r: PartnerRequest, text: string) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT.email)}&su=${encodeURIComponent(subject(r))}&body=${encodeURIComponent(text)}`;

export function PartnerForm({ kind, offer = "" }: { kind: PartnerKind; offer?: string }) {
  const [data, setData] = useState<PartnerRequest>({ kind, business: "", person: "", phone: "", email: "", instagram: "", city: "", offer });
  const [errors, setErrors] = useState<ReturnType<typeof validatePartnerRequest>>({});
  const [message, setMessage] = useState<string>();
  const field = (key: Exclude<keyof PartnerRequest, "kind">) => ({
    value: data[key], error: errors[key],
    onChange: (e: { target: { value: string } }) => { setData({ ...data, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined }); setMessage(undefined); },
  });
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validatePartnerRequest(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
    const text = partnerRequestMessage(data);
    setMessage(text);
    window.open(sendUrl(data, text), BY_WHATSAPP ? "_blank" : "_self", "noopener,noreferrer");
  };

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div><h1 className="text-3xl">Haz visible tu negocio</h1><p className="mt-2 text-lg">Déjanos tus datos y te contactamos para mostrarte aquí y en nuestro marketing.</p></div>
      <Card featured>
        <form noValidate onSubmit={submit} className="grid gap-5">
          <Segmented label="¿Qué quieres sumar?" stacked value={data.kind} onChange={(v) => { setData({ ...data, kind: v }); setMessage(undefined); }} options={[...PARTNER_KINDS]} />
          <Input label="Nombre del negocio" name="business" autoComplete="organization" maxLength={80} {...field("business")} />
          <Input label="Tu nombre" name="person" autoComplete="name" maxLength={80} {...field("person")} />
          <Input label="WhatsApp o teléfono" name="phone" type="tel" autoComplete="tel" maxLength={20} {...field("phone")} />
          <Input label="Instagram de la empresa (opcional)" name="instagram" placeholder="@tunegocio" autoCapitalize="none" spellCheck={false} maxLength={80} {...field("instagram")} />
          <Input label="Correo (opcional)" name="email" type="email" autoComplete="email" maxLength={120} {...field("email")} />
          <Input label="Comuna (opcional)" name="city" maxLength={60} {...field("city")} />
          <Input label="¿Qué ofreces?" name="offer" placeholder="Ejemplo: pintura y desabolladura" maxLength={200} {...field("offer")} />
          <Button type="submit" size="lg">{BY_WHATSAPP ? <><MessageCircle aria-hidden />Enviar por WhatsApp</> : <><Mail aria-hidden />Enviar por correo</>}</Button>
          <p className="text-muted">Se abre {BY_WHATSAPP ? "WhatsApp" : "tu correo"} con tus datos escritos. Tú lo envías.</p>
        </form>
        <div aria-live="polite">
          {message && (
            <Notice tone="sky" className="mt-4 grid gap-3">
              <p><strong>Falta un paso:</strong> presiona enviar en {BY_WHATSAPP ? "WhatsApp" : "tu correo"}. Esta página no guarda tus datos.</p>
              {BY_WHATSAPP && <Button asChild variant="secondary"><a href={sendUrl(data, message)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Abrir WhatsApp de nuevo</a></Button>}
              <p>¿No se abrió nada?</p>
              <Button asChild variant="secondary"><a href={gmailUrl(data, message)} target="_blank" rel="noreferrer"><Mail aria-hidden />Abrir en Gmail</a></Button>
              <CopyButton text={message}>Copiar mis datos</CopyButton>
            </Notice>
          )}
        </div>
      </Card>
      <ContactCard />
    </div>
  );
}
