import { AtSign, Mail, Phone } from "lucide-react";
import { Card } from "@/components/ui/bits";
import { CONTACT } from "@/config/contact";
import { mailtoUrl, telUrl } from "@/services/messages";

const link = "flex min-h-12 items-center gap-3 font-semibold underline underline-offset-4 [&_svg]:shrink-0";

const Links = ({ email, instagram }: { email: string; instagram: string }) => (
  <>
    {instagram && <li><a className={link} href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer" aria-label={`Instagram @${instagram}`}><AtSign aria-hidden />{instagram}</a></li>}
    {email && <li><a className={link} href={mailtoUrl("Contacto desde ChoqueCTM", "", email)}><Mail aria-hidden /><span className="min-w-0 break-words [overflow-wrap:anywhere]">{email}</span></a></li>}
  </>
);

export const ContactCard = () => (
  <Card className="grid gap-5 sm:grid-cols-2">
    <div>
      <h2 className="text-2xl">ChoqueCTM</h2>
      <ul className="mt-1">
        {CONTACT.whatsapp && <li><a className={link} href={telUrl(`+${CONTACT.whatsapp}`)}><Phone aria-hidden />+{CONTACT.whatsapp}</a></li>}
        <Links {...CONTACT} />
      </ul>
    </div>
    <div>
      <h2 className="text-2xl">{CONTACT.founder.name}</h2>
      <p className="text-muted">Fundador</p>
      <ul className="mt-1"><Links {...CONTACT.founder} /></ul>
    </div>
  </Card>
);
