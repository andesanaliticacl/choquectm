import { AtSign, MessageCircle } from "lucide-react";
import { Mascot } from "@/components/brand/art";
import { Button } from "@/components/ui/button";
import { CONTACT } from "@/config/contact";

/** Sin enlace del canal en `config/contact.ts`, dice "Próximamente" y lleva al Instagram. */
export const ChannelCard = ({ url = CONTACT.whatsappChannel }: { url?: string }) => (
  <section className="flex items-center gap-4 overflow-hidden rounded-2xl border-[3px] border-black bg-surface p-4 shadow-hard sm:p-6">
    <div className="grid flex-1 justify-items-start gap-3">
      <p className="rounded-full border-2 border-black bg-yellow px-3 py-0.5 font-bold">{url ? "Canal de WhatsApp" : "Próximamente"}</p>
      <h2 className="text-2xl sm:text-3xl">Las ofertas, directo en tu WhatsApp</h2>
      {url
        ? <><p>Gratis. Nadie más ve tu número.</p><Button asChild><a href={url} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Unirme al canal</a></Button></>
        : <><p>Mientras armamos el canal, estamos en Instagram.</p><Button asChild variant="secondary"><a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noreferrer"><AtSign aria-hidden />Seguir en Instagram</a></Button></>}
    </div>
    <div aria-hidden className="relative hidden w-44 shrink-0 min-[420px]:block sm:w-64">
      <span className="absolute -top-2 right-0 z-10 grid size-14 rotate-6 place-items-center rounded-2xl rounded-bl-none border-[3px] border-black bg-green text-white sm:size-18"><MessageCircle className="size-8 sm:size-10" /></span>
      <Mascot blink className="mt-6 w-full" />
    </div>
  </section>
);
