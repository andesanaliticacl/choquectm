import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { seedOffers, seedParts, seedStores } from "@/mock/seed";

const sql = (v: unknown): string => {
  if (v === undefined || v === null) return "null";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return `array[${v.map(sql).join(", ")}]::text[]`;
  return `'${(typeof v === "object" ? JSON.stringify(v) : String(v)).replaceAll("'", "''")}'`;
};
const insert = (table: string, columns: string, rows: unknown[][]) =>
  `insert into ${table} (${columns}) values\n${rows.map((r) => `  (${r.map(sql).join(", ")})`).join(",\n")};\n`;

/** seed.sql sale de mock/seed.ts. Para regenerarlo: npm run seed:sql */
it("supabase/seed.sql está al día con el seed", async () => {
  const text = [
    "-- Generado desde mock/seed.ts con `npm run seed:sql`. No editar a mano.",
    "-- Datos públicos. Autos, recordatorios y preferencias dependen de un usuario real.\n",
    insert("stores", "id, name, kind, is_partner, address, phone, whatsapp, hours, shipping_cost", seedStores.map((s) => [s.id, s.name, s.kind, s.isPartner, s.address, s.phone, s.whatsapp, s.hours, s.shippingCost])),
    insert("products", "id, name, zone, category, size, side, keywords, default_note, optional", seedParts.map((p) => [p.id, p.name, p.zone, p.category, p.size, p.side, p.keywords ?? [], p.defaultNote, p.optional ?? false])),
    insert("offers", "id, product_id, store_id, price, price_includes_vat, code, kind, validity_days, is_demo", seedOffers.map((o) => [o.id, o.partId, o.storeId, o.price, o.priceIncludesVat, o.code, o.kind, o.validityDays, o.isDemo ?? false])),
    insert("product_compatibility", "offer_id, product_id, fitment", [
      ...seedOffers.map((o) => [o.id, null, o.fitment]),
      ...seedParts.filter((p) => p.fitment).map((p) => [null, p.id, p.fitment]),
    ]),
  ].join("\n");
  await expect(text).toMatchFileSnapshot("../supabase/seed.sql");
  const schema = readFileSync("supabase/schema.sql", "utf8").replaceAll("\r\n", "\n");
  await expect(`-- Generado con \`npm run seed:sql\`. Pégalo completo en el SQL Editor de un proyecto nuevo de Supabase.\nbegin;\n\n${schema}\n${text}\ncommit;\n`).toMatchFileSnapshot("../supabase/setup.sql");
});
