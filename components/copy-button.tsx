"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/utils/share";
import { Button } from "./ui/button";

export function CopyButton({ text, children, ...props }: { text: string; children: React.ReactNode } & Pick<React.ComponentProps<typeof Button>, "variant" | "className">) {
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");
  return (
    <Button variant="secondary" {...props} onClick={async () => setState((await copyText(text)) ? "ok" : "error")}>
      {state === "ok" ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{state === "ok" ? "Copiado" : state === "error" ? "No se pudo copiar" : children}</span>
    </Button>
  );
}
