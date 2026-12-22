import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="px-4 py-16">
      <EmptyState title="Por aquí no pasa ningún auto.">
        <p>Esta página no existe o cambió de dirección.</p>
        <Button asChild><Link href="/">Ir al inicio</Link></Button>
      </EmptyState>
    </main>
  );
}
