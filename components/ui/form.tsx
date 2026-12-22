"use client";
import { useId } from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/utils/cn";

const control = "min-h-12 w-full rounded-xl border-2 border-black bg-surface px-3 text-base placeholder:text-muted disabled:border-line disabled:bg-bg aria-invalid:border-red";

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: React.ReactNode; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-bold">{label}</label>
      {children}
      {error
        ? <p id={`${id}-help`} role="alert" className="mt-1 font-semibold text-red-text">{error}</p>
        : hint && <p id={`${id}-help`} className="mt-1 text-muted">{hint}</p>}
    </div>
  );
}

type FieldProps = { label: string; hint?: React.ReactNode; error?: string };

export function Input({ label, hint, error, className, ...props }: FieldProps & React.ComponentProps<"input">) {
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input {...props} id={id} aria-invalid={!!error} aria-describedby={hint || error ? `${id}-help` : undefined} className={cn(control, className)} />
    </Field>
  );
}

export function Select({ label, hint, error, className, children, ...props }: FieldProps & React.ComponentProps<"select">) {
  const auto = useId();
  const id = props.id ?? auto;
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select {...props} id={id} aria-invalid={!!error} aria-describedby={hint || error ? `${id}-help` : undefined} className={cn(control, className)}>{children}</select>
    </Field>
  );
}

export function Switch({ label, checked, onChange }: { label: React.ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-12 items-center justify-between gap-4">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <SwitchPrimitive.Root id={id} checked={checked} onCheckedChange={onChange}
        className="relative h-8 w-14 shrink-0 rounded-full border-2 border-black bg-line transition-colors data-[state=checked]:bg-yellow">
        <SwitchPrimitive.Thumb className="block size-6 translate-x-0.5 rounded-full border-2 border-black bg-surface transition-transform data-[state=checked]:translate-x-[26px]" />
      </SwitchPrimitive.Root>
    </div>
  );
}

/** Grupo de opciones excluyentes con radios nativos (teclado incluido). */
export function Segmented<T extends string | number>({ label, hideLabel, options, value, onChange, stacked }: {
  label: string; hideLabel?: boolean; options: { value: T; label: React.ReactNode }[]; value: T; onChange: (v: T) => void; stacked?: boolean;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className={cn("mb-1 font-bold", hideLabel && "sr-only")}>{label}</legend>
      <div className={cn("gap-2", stacked ? "grid" : "grid auto-cols-fr grid-flow-col")}>
        {options.map((o) => (
          <label key={String(o.value)}
            className={cn("flex min-h-12 cursor-pointer items-center rounded-xl border-2 border-line bg-surface px-3 py-2 font-semibold leading-tight has-checked:border-black has-checked:bg-yellow has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-700",
              stacked ? "gap-3" : "justify-center text-center")}>
            <input type="radio" name={name} className={stacked ? "size-5 shrink-0 accent-black" : "sr-only"} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
