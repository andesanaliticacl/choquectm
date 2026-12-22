import type { Metadata } from "next";
import { StorePage, type StoreParams } from "@/features/store/store";

export const metadata: Metadata = { title: "Buscar" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const params = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])) as StoreParams;
  return <StorePage key={JSON.stringify(params)} params={params} />;
}
