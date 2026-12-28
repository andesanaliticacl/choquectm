import SumateForm from "@/components/SumateForm";
import { TIPOS_SUMATE, type TipoSumate } from "@/services/sumate";

export const metadata = { title: "Suma tu negocio · ChoqueCTM" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tipo?: string; ofrece?: string }> }) {
  const p = await searchParams;
  const tipo = TIPOS_SUMATE.some((t) => t.value === p.tipo) ? (p.tipo as TipoSumate) : "tienda";
  return <SumateForm key={`${tipo}-${p.ofrece ?? ""}`} tipo={tipo} ofrece={p.ofrece?.slice(0, 200) ?? ""} />;
}
