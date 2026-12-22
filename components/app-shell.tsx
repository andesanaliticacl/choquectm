"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, CircleHelp, House, ShoppingCart, Siren, UserRound } from "lucide-react";
import { useAppStatus, useSaveError } from "@/contexts/app-state";
import { cn } from "@/utils/cn";
import { formatPlate } from "@/utils/plate";
import { Isotipo, Wordmark } from "./brand/logo";
import { CarArt, Mascot } from "./brand/art";
import { Button } from "./ui/button";
import { EmptyState } from "./empty-state";
import { DemoBar } from "@/features/demo";

const NAV = [
  { href: "/", label: "Inicio", icon: House, also: "/tienda" },
  { href: "/garage", label: "Mi Garage", icon: Car, also: "/recordatorios" },
  { href: "/compras", label: "Carro", icon: ShoppingCart, also: "/compras" },
];

function NavIcon({ icon: Icon, cart }: { icon: typeof Car; cart: boolean }) {
  const s = useAppStatus();
  const count = cart && s.kind === "ready" ? s.state.items.length : 0;
  return (
    <span className="relative">
      <Icon aria-hidden className="size-7" />
      {count > 0 && <span className="absolute -right-3 -top-2 grid h-6 min-w-6 place-items-center rounded-full border-2 border-black bg-red-text px-1 text-xs font-extrabold text-white">{count}<span className="sr-only"> piezas</span></span>}
    </span>
  );
}

const Emergency = ({ className }: { className?: string }) => (
  <Button asChild className={className}><Link href="/emergencia"><Siren aria-hidden />Quedé en pana</Link></Button>
);

/** Siempre visible en móvil, chico para no tapar los botones. */
const FloatingEmergency = ({ raised }: { raised: boolean }) => (
  <Button asChild className={cn("fixed right-3 z-40 size-16 flex-col gap-0 rounded-full p-0 text-sm lg:hidden [&_svg]:size-6", raised ? "bottom-44" : "bottom-24")}>
    <Link href="/emergencia" aria-label="Quedé en pana"><Siren aria-hidden />Pana</Link>
  </Button>
);

function VehicleChip() {
  const s = useAppStatus();
  if (s.kind !== "ready") return null;
  const v = s.state.vehicle;
  if (!v) return <Button asChild variant="secondary"><Link href="/guardar-auto">Guardar mi auto</Link></Button>;
  return (
    <Link href="/garage" aria-label={`Auto activo: ${v.nickname || v.model} ${v.year}. Ir a Mi Garage`} className="flex min-h-12 items-center gap-2 rounded-xl px-2 hover:bg-black/5">
      <CarArt color={v.color} className="w-14" />
      <span className="text-left leading-tight">
        <span className="block max-w-36 truncate font-bold">{v.nickname || `${v.model} ${v.year}`}</span>
        <span className="block text-sm font-semibold text-muted">{formatPlate(v.plate)}</span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const status = useAppStatus();
  const saveError = useSaveError();
  const emergency = pathname.startsWith("/emergencia");
  const active = (n: (typeof NAV)[number]) => pathname === n.href || pathname.startsWith(n.also) || (n.href !== "/" && pathname.startsWith(`${n.href}/`));

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
      <a href="#contenido" className="sr-only z-50 rounded-xl bg-black p-3 text-white focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Saltar al contenido</a>

      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r-2 border-black bg-surface p-4 lg:flex">
        <Link href="/" className="flex items-center gap-2"><Isotipo size={56} /><Wordmark /></Link>
        <nav aria-label="Principal" className="grid gap-1">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}
              className={cn("flex min-h-14 items-center gap-4 rounded-xl px-3 text-lg font-bold", active(n) ? "bg-yellow" : "hover:bg-black/5")}>
              <NavIcon icon={n.icon} cart={n.href === "/compras"} />{n.label}
            </Link>
          ))}
        </nav>
        {!emergency && <Emergency className="mt-auto" />}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b-2 border-black bg-surface px-3 lg:justify-end lg:px-8">
          <Link href="/" className="flex min-h-12 items-center gap-1.5 lg:hidden"><Isotipo size={52} priority /><Wordmark /></Link>
          <div className="hidden lg:block"><VehicleChip /></div>
          <div className="flex">
            <Button asChild variant="ghost" size="icon"><Link href="/ayuda" aria-label="¿Cómo funciona?"><CircleHelp className="!size-7" /></Link></Button>
            <Button asChild variant="ghost" size="icon"><Link href="/perfil" aria-label="Mi perfil"><UserRound className="!size-7" /></Link></Button>
          </div>
        </header>

        <main id="contenido" tabIndex={-1} className={cn("mx-auto max-w-5xl px-4 pt-6 outline-none lg:px-8 lg:pb-16", emergency ? "pb-28" : "pb-44")}>
          <DemoBar />
          {saveError && <p role="alert" className="mb-4 rounded-xl border-2 border-red bg-red/5 p-3 font-bold">Ups, quedamos en pana nosotros. No pudimos guardar el último cambio. Intenta de nuevo.</p>}
          {status.kind === "ready" ? children
            : status.kind === "error" ? (
              <EmptyState title="Ups, quedamos en pana nosotros."><Button onClick={status.retry}>Intentar de nuevo</Button></EmptyState>
            ) : (
              <div role="status" className="grid justify-items-center gap-4 py-16 text-center font-bold">
                <Mascot blink className="size-28" />Llamando a las tiendas… (ojalá no estén almorzando).
              </div>
            )}
        </main>
      </div>

      {!emergency && <FloatingEmergency raised={pathname === "/compras"} />}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t-2 border-black bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}
            className="flex min-h-18 flex-col items-center justify-center gap-0.5 text-center font-bold leading-tight">
            <span className={cn("rounded-xl px-5 py-1", active(n) && "bg-yellow")}><NavIcon icon={n.icon} cart={n.href === "/compras"} /></span>{n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Para pantallas que no tienen sentido sin un auto guardado. */
export function NeedsVehicle({ children }: { children: React.ReactNode }) {
  const s = useAppStatus();
  if (s.kind === "ready" && s.state.vehicle) return children;
  return (
    <EmptyState title="Primero cuéntanos qué auto tienes.">
      <p>Con eso te mostramos solo lo que le sirve.</p>
      <Button asChild size="lg"><Link href="/guardar-auto">Guardar mi auto</Link></Button>
    </EmptyState>
  );
}
