"use client";
import { CircleAlert, CircleCheck, CircleHelp, Clock } from "lucide-react";
import { Card } from "@/components/ui/bits";
import { REMINDER_INFO, type ReminderState } from "@/services/reminders";
import type { Reminder } from "@/types";
import { cn } from "@/utils/cn";

const LOOK = {
  ok: { label: "Al día", icon: CircleCheck, className: "text-green-text" },
  soon: { label: "Pronto", icon: Clock, className: "text-amber-text" },
  overdue: { label: "Vencido", icon: CircleAlert, className: "text-red-text" },
  unknown: { label: "Falta un dato", icon: CircleHelp, className: "text-muted" },
};

export function ReminderRow({ reminder, state, children }: { reminder: Reminder; state: ReminderState; children?: React.ReactNode }) {
  const { label, icon: Icon, className } = LOOK[state.status];
  return (
    <Card className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <div><h3 className="text-lg">{REMINDER_INFO[reminder.kind].label}</h3><p>{state.message}</p></div>
        <span className={cn("flex shrink-0 items-center gap-1.5 font-bold", className)}><Icon aria-hidden className="size-6" />{label}</span>
      </div>
      {children}
    </Card>
  );
}
