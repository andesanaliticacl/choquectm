"use client";
import { useState } from "react";
import { Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/bits";
import { useApp } from "@/contexts/app-state";
import type { ListItem } from "@/types";

/** Quitar piezas con opción de reincorporarlas mientras sigas en la pantalla. */
export function useRemovable() {
  const { items, removeItem, restoreItem } = useApp();
  const [removed, setRemoved] = useState<{ item: ListItem; index: number }[]>([]);
  return {
    removed: removed.filter((r) => !items.some((i) => i.partId === r.item.partId)),
    remove(partId: string) {
      const index = items.findIndex((i) => i.partId === partId);
      const item = items[index];
      if (!item) return;
      setRemoved((r) => [...r.filter((x) => x.item.partId !== partId), { item, index }]);
      removeItem(partId);
    },
    restore(partId: string) {
      const entry = removed.find((r) => r.item.partId === partId);
      if (!entry) return;
      setRemoved((r) => r.filter((x) => x !== entry));
      restoreItem(entry.item, entry.index);
    },
  };
}

export function RemovedParts({ removed, restore }: Pick<ReturnType<typeof useRemovable>, "removed" | "restore">) {
  const { parts } = useApp();
  const hinges = removed.some((r) => r.item.partId.startsWith("bisagra"));
  return (
    <div aria-live="polite" className="empty:-mb-5">
      {removed.length > 0 && (
        <Notice tone="sky">
          <p className="font-bold">{hinges ? "Las bisagras después, cuando diga el mecánico." : "Quitaste estas piezas:"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {removed.map(({ item }) => (
              <Button key={item.partId} variant="secondary" className="px-3" onClick={() => restore(item.partId)}>
                <Undo2 aria-hidden />Volver a agregar {parts.find((p) => p.id === item.partId)?.name.toLowerCase()}
              </Button>
            ))}
          </div>
        </Notice>
      )}
    </div>
  );
}
