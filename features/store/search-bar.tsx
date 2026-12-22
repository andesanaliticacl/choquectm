"use client";
import { Search } from "lucide-react";
import { cn } from "@/utils/cn";

export function SearchBar({ value, onChange, onSubmit, className }: { value: string; onChange: (v: string) => void; onSubmit?: () => void; className?: string }) {
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}
      className={cn("flex rounded-2xl border-[3px] border-black bg-surface shadow-hard focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-blue-700", className)}>
      <input type="search" aria-label="Buscar un repuesto" placeholder="Busca tu repuesto" enterKeyHint="search" value={value} onChange={(e) => onChange(e.target.value)}
        className="min-h-14 min-w-0 flex-1 rounded-l-xl bg-transparent px-4 text-lg font-semibold outline-none placeholder:text-muted" />
      <button type="submit" aria-label="Buscar" className="grid w-16 place-items-center rounded-r-xl border-l-[3px] border-black bg-yellow hover:bg-yellow-dark"><Search aria-hidden className="size-7" strokeWidth={3} /></button>
    </form>
  );
}
