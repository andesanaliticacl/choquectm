"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoBadge, HealthGauge, Card, SectionTitle } from "@/components/ui/bits";
import { Input, Switch } from "@/components/ui/form";
import { useApp } from "@/contexts/app-state";
import { completeReminder, healthScore, REMINDER_INFO, reminderState } from "@/services/reminders";
import type { Reminder } from "@/types";
import { today } from "@/utils/dates";
import { parseCLP } from "@/utils/money";
import { ReminderRow } from "./reminder-row";

function KmInput({ label, value, onSave }: { label: string; value?: number; onSave: (n: number | undefined) => void }) {
  const [text, setText] = useState(value?.toString() ?? "");
  const [last, setLast] = useState(value);
  if (value !== last) { setLast(value); setText(value?.toString() ?? ""); }
  return <Input label={label} inputMode="numeric" maxLength={9} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => { const n = parseCLP(text); if (n !== value) onSave(n); }} />;
}

export function Reminders() {
  const { vehicle: v, vehicleReminders, saveReminder, saveVehicle } = useApp();
  const vehicle = v!;
  const date = today();
  const active = vehicleReminders.filter((r) => r.enabled);
  const editor = (r: Reminder) => {
    const info = REMINDER_INFO[r.kind];
    const canComplete = !info.byKm || vehicle.mileageKm !== undefined;
    return (
      <details>
        <summary className="flex min-h-12 items-center font-bold underline underline-offset-4">Editar</summary>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          {info.byKm ? (
            <>
              <KmInput label="Última vez, en km" value={r.lastKm} onSave={(lastKm) => saveReminder({ ...r, lastKm })} />
              <KmInput label="Repetir cada (km)" value={r.everyKm} onSave={(everyKm) => saveReminder({ ...r, everyKm: everyKm || undefined })} />
            </>
          ) : <Input label="Fecha" type="date" hint={info.help} value={r.dueDate ?? ""} onChange={(e) => saveReminder({ ...r, dueDate: e.target.value || undefined })} />}
        </div>
        <Button variant="secondary" className="mt-4 w-full sm:w-auto" disabled={!canComplete} onClick={() => saveReminder(completeReminder(r, vehicle, date))}>Ya lo hice</Button>
      </details>
    );
  };
  return (
    <div className="grid gap-8">
      <div><h1 className="text-3xl">Recordatorios de tu {vehicle.nickname || vehicle.model}</h1></div>
      <Card featured className="grid gap-4">
        <HealthGauge value={healthScore(vehicleReminders, vehicle, date)} label="Salud del auto" />
        <p>Sube con las mantenciones y papeles al día. Baja cuando algo vence.</p>
        <KmInput key={vehicle.id} label="Kilometraje actual" value={vehicle.mileageKm} onSave={(mileageKm) => saveVehicle({ ...vehicle, mileageKm })} />
      </Card>
      <ul className="grid gap-4">{active.map((r) => <li key={r.id}><ReminderRow reminder={r} state={reminderState(r, vehicle, date)}>{editor(r)}</ReminderRow></li>)}</ul>
      <section>
        <SectionTitle>¿Qué quieres recordar?</SectionTitle>
        <Card className="divide-y-2 divide-line">{vehicleReminders.map((r) => <Switch key={r.id} label={REMINDER_INFO[r.kind].label} checked={r.enabled} onChange={(enabled) => saveReminder({ ...r, enabled })} />)}</Card>
      </section>
      <div><DemoBadge>Próximamente: avisos por WhatsApp</DemoBadge></div>
    </div>
  );
}
