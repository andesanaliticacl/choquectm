"use client";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useApp } from "@/contexts/app-state";
import { mailtoUrl, quoteRequestMessage, telUrl, whatsappUrl } from "@/services/messages";

export function RequestPricesDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { vehicle, items, parts, stores, preferences } = useApp();
  const message = quoteRequestMessage(vehicle!, items, parts, preferences.partKind);
  const fav = (id: string) => Number(preferences.favoriteStoreIds.includes(id));
  const list = stores.filter((s) => s.kind !== "taller").sort((a, b) => fav(b.id) - fav(a.id));
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Pide precios con un solo mensaje" description="Tú lo envías. Cuando te respondan, carga el precio en “Agregar cotización manual”.">
      <pre tabIndex={0} aria-label="Mensaje para las tiendas" className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-xl border-2 border-line bg-bg p-3 font-sans">{message}</pre>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <CopyButton text={message} variant="primary">Copiar mensaje</CopyButton>
        <Button asChild variant="secondary"><a href={mailtoUrl(`Cotización repuestos ${vehicle!.model} ${vehicle!.year}`, message)}><Mail aria-hidden />Abrir en el correo</a></Button>
      </div>
      <h3 className="mb-1 mt-6 text-xl">Enviar a una tienda</h3>
      <ul className="grid divide-y-2 divide-line">
        {list.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <span className="font-bold">{s.name}</span>
            {s.whatsapp ? <Button asChild variant="secondary"><a href={whatsappUrl(message, s.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />WhatsApp</a></Button>
              : s.phone ? <Button asChild variant="secondary"><a href={telUrl(s.phone)}><Phone aria-hidden />Llamar</a></Button>
              : <span className="text-muted">Contacto por confirmar</span>}
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
