import type { Order, Reminder, ReminderKind, Vehicle } from "@/types";
import { addYear, daysBetween, formatDate, nextMarch31 } from "@/utils/dates";

export type ReminderStatus = "ok" | "soon" | "overdue" | "unknown";

export const REMINDER_INFO: Record<ReminderKind, { label: string; help: string; byKm: boolean; core: boolean }> = {
  permiso: { label: "Permiso de circulación", help: "Normalmente vence el 31 de marzo.", byKm: false, core: true },
  soap: { label: "SOAP", help: "Se renueva junto con el permiso de circulación.", byKm: false, core: true },
  revision: { label: "Revisión técnica", help: "La fecha está en tu último certificado.", byKm: false, core: true },
  mantencion: { label: "Mantención", help: "Según tu kilometraje.", byKm: true, core: true },
  aceite: { label: "Cambio de aceite", help: "Según tu kilometraje.", byKm: true, core: false },
  neumaticos: { label: "Neumáticos", help: "Según tu kilometraje.", byKm: true, core: false },
  bateria: { label: "Batería", help: "Anota cuándo quieres revisarla.", byKm: false, core: false },
};

const KINDS = Object.keys(REMINDER_INFO) as ReminderKind[];
const DEFAULT_KM: Partial<Record<ReminderKind, number>> = { mantencion: 10_000, aceite: 10_000, neumaticos: 40_000 };

export function defaultReminders(vehicleId: string, today: string): Reminder[] {
  return KINDS.map((kind) => ({
    id: `${vehicleId}-${kind}`,
    vehicleId,
    kind,
    enabled: REMINDER_INFO[kind].core,
    dueDate: kind === "permiso" || kind === "soap" ? nextMarch31(today) : undefined,
    everyKm: DEFAULT_KM[kind],
  }));
}

export interface ReminderState {
  status: ReminderStatus;
  message: string;
  /** Menor = más urgente */
  urgency: number;
}

const km = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} km`;

export function reminderState(r: Reminder, vehicle: Pick<Vehicle, "mileageKm">, today: string): ReminderState {
  if (REMINDER_INFO[r.kind].byKm) {
    if (vehicle.mileageKm === undefined) return { status: "unknown", message: "Agrega el kilometraje de tu auto", urgency: 500 };
    if (r.lastKm === undefined || !r.everyKm) return { status: "unknown", message: "¿A qué kilometraje la hiciste?", urgency: 500 };
    const left = r.lastKm + r.everyKm - vehicle.mileageKm;
    if (left <= 0) return { status: "overdue", message: `Te pasaste por ${km(-left)}`, urgency: -1 };
    return { status: left <= 1000 ? "soon" : "ok", message: `Faltan ${km(left)}`, urgency: left <= 1000 ? 10 : 400 };
  }
  if (!r.dueDate) return { status: "unknown", message: "Falta la fecha", urgency: 500 };
  const days = daysBetween(today, r.dueDate);
  if (days < 0) return { status: "overdue", message: `Venció el ${formatDate(r.dueDate)}`, urgency: days };
  if (days === 0) return { status: "soon", message: "Vence hoy", urgency: 0 };
  return {
    status: days <= 30 ? "soon" : "ok",
    message: `${days === 1 ? "Falta 1 día" : `Faltan ${days} días`} · ${formatDate(r.dueDate)}`,
    urgency: days,
  };
}

const POINTS: Record<ReminderStatus, number> = { ok: 1, soon: 0.75, unknown: 0.5, overdue: 0 };

/** 0–100. Sube con lo que está al día y baja con lo vencido. Lo que no sabemos cuenta la mitad. */
export function healthScore(reminders: Reminder[], vehicle: Pick<Vehicle, "mileageKm">, today: string): number {
  const active = reminders.filter((r) => r.enabled);
  if (!active.length) return 50;
  const points = active.reduce((acc, r) => acc + POINTS[reminderState(r, vehicle, today).status], 0);
  return Math.round((points / active.length) * 100);
}

/** Marca como hecho: corre la fecha un año o parte a contar desde el kilometraje actual. */
export function completeReminder(r: Reminder, vehicle: Pick<Vehicle, "mileageKm">, today: string): Reminder {
  if (REMINDER_INFO[r.kind].byKm) return vehicle.mileageKm === undefined ? r : { ...r, lastKm: vehicle.mileageKm };
  if (r.kind === "permiso" || r.kind === "soap") {
    if (r.dueDate && r.dueDate > today) return { ...r, dueDate: addYear(r.dueDate) };
    const next = nextMarch31(today);
    return { ...r, dueDate: next === today ? addYear(next) : next };
  }
  return { ...r, dueDate: addYear(r.dueDate && r.dueDate > today ? r.dueDate : today) };
}

/** Qué tan completo está el perfil del auto (0–100). */
export function profileCompletion(v: Vehicle, reminders: Reminder[]): { percent: number; next?: string } {
  const checks: [boolean, string][] = [
    [true, "Guarda tu auto"],
    [!!v.phase || !!v.version, "Agrega la versión"],
    [!!v.engine, "Agrega el motor"],
    [!!v.color, "Elige el color"],
    [!!v.workshop, "Elige tu taller"],
    [v.mileageKm !== undefined, "Agrega el kilometraje"],
    [!!v.vin, "Agrega el VIN"],
    [!!reminders.find((r) => r.kind === "revision")?.dueDate, "Agrega la fecha de la revisión técnica"],
  ];
  const done = checks.filter(([ok]) => ok).length;
  return { percent: Math.round((done / checks.length) * 100), next: checks.find(([ok]) => !ok)?.[1] };
}

export const SAVER_THRESHOLD = 40_000;

export function badges(orders: Order[], reminders: Reminder[], vehicle: Vehicle | undefined, today: string) {
  const papers = reminders.filter((r) => ["permiso", "soap", "revision"].includes(r.kind));
  const saved = orders.reduce((acc, o) => acc + o.savings, 0);
  return [
    { id: "primera", name: "Primera compra", how: "Confirma tu primer pedido.", earned: orders.length > 0 },
    { id: "ahorrador", name: "Ahorrador pro", how: "Ahorra $40.000 o más en total.", earned: saved >= SAVER_THRESHOLD },
    {
      id: "papeles", name: "Papeles al día", how: "Ten permiso, SOAP y revisión técnica vigentes.",
      earned: !!vehicle && papers.length === 3 && papers.every((r) => ["ok", "soon"].includes(reminderState(r, vehicle, today).status)),
    },
  ];
}
