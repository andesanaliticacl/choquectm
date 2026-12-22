"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { isValidPlate, normalizePlate } from "@/utils/plate";
import { setPlateDraft } from "./plate-draft";

export const PLATE_ERROR = "Revisa la patente. Debe ser como BBBB·12 o AA·1234.";
export const plateInputProps = {
  autoComplete: "off", autoCapitalize: "characters", spellCheck: false, maxLength: 10, placeholder: "BBBB·12",
  className: "min-h-16 text-center font-display text-3xl font-normal uppercase tracking-widest placeholder:text-muted/60",
} as const;

export function PlateForm() {
  const router = useRouter();
  const [plate, setPlate] = useState("");
  const [error, setError] = useState<string>();
  return (
    <form noValidate className="grid gap-4" onSubmit={(e) => {
      e.preventDefault();
      if (!isValidPlate(plate)) return setError(PLATE_ERROR);
      setPlateDraft(normalizePlate(plate));
      router.push("/guardar-auto");
    }}>
      <Input label="Patente de tu auto" value={plate} error={error} onChange={(e) => { setPlate(e.target.value); setError(undefined); }} {...plateInputProps} />
      <Button type="submit" size="lg">Guardar mi auto</Button>
    </form>
  );
}
