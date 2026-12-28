"use client";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";

/** Abre el buscador ya filtrado (marca, tienda, zona...). */
export function useIrABuscar() {
  const { setFiltroInicial, setBusqueda } = useApp();
  const router = useRouter();
  return (filtro: Record<string, string>) => { setBusqueda(""); setFiltroInicial(filtro); router.push("/buscar"); };
}
