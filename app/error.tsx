"use client";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="px-4 py-16">
      <EmptyState title="Ups, quedamos en pana nosotros."><Button onClick={reset}>Intentar de nuevo</Button></EmptyState>
    </main>
  );
}
