"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import { useApp } from "@/contexts/AppContext";

/** Buscador de la cabecera: siempre a mano y funciona sin tener un auto guardado. */
export default function SearchBox() {
  const [q, setQ] = useState("");
  const { recordar } = useApp();
  const router = useRouter();
  const ir = (texto: string) => { recordar(texto); router.push(texto.trim() ? `/buscar?q=${encodeURIComponent(texto.trim())}` : "/buscar"); };
  return (
    <form role="search" className="relative w-full" onSubmit={(e) => { e.preventDefault(); ir(q); }}>
      <SearchInput value={q} onChange={setQ} onPick={ir} placeholder="¿Qué repuesto buscas?" />
      <button aria-label="Buscar" className="absolute right-0 top-0 grid h-12 w-16 place-items-center rounded-full bg-ambar-400 text-neutral-900 hover:bg-ambar-300"><Search size={22} /></button>
    </form>
  );
}
