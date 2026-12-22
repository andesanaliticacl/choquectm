// @vitest-environment node
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";

/** Corre supabase/setup.sql en un Postgres real, con lo mínimo que Supabase trae de fábrica. */
const db = new PGlite();
const ANA = "00000000-0000-4000-8000-00000000000a", BETO = "00000000-0000-4000-8000-00000000000b";
const CAR = "00000000-0000-4000-8000-0000000000c1";

async function as<T = Record<string, unknown>>(user: string | null, sql: string): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}; set local request.jwt.claim.sub = '${user ?? ""}';`);
    return (await tx.query<T>(sql)).rows;
  });
}

beforeAll(async () => {
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    create schema auth;
    create table auth.users (id uuid primary key, email text, is_anonymous boolean default true);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;`);
  await db.exec(readFileSync("supabase/setup.sql", "utf8"));
  await db.exec(`insert into auth.users (id) values ('${ANA}'), ('${BETO}');`);
  await as(ANA, `insert into vehicles (id, plate, make, model, year, color, workshop) values ('${CAR}', 'BBCD32', 'Renault', 'Symbol', 2018, '#8A5A35', 'X')`);
  await as(ANA, `insert into reminders (id, vehicle_id, kind) values ('${CAR}-soap', '${CAR}', 'soap')`);
  await as(ANA, `insert into quote_requests (vehicle_id) values ('${CAR}')`);
  await as(ANA, `insert into quote_items (request_id, product_id, position, quantity) select id, 'capo', 0, 1 from quote_requests`);
  await as(ANA, `insert into orders (id, vehicle_id, total, savings, delivery) values ('${CAR}', '${CAR}', 1000, 0, 'casa')`);
  await as(ANA, `insert into order_items (order_id, product_id, product_name, store_id, quantity, unit_price) values ('${CAR}', 'capo', 'Capó', 'comauto', 1, 1000)`);
  await as(ANA, `insert into offers (id, user_id, product_id, store_id, price, price_includes_vat) values ('de-ana', '${ANA}', 'capo', 'comauto', 1000, true)`);
  await as(ANA, `insert into product_compatibility (offer_id, fitment) values ('de-ana', '{}')`);
}, 60_000);
afterAll(() => db.close());

const PERSONAL = ["profiles", "preferences", "vehicles", "reminders", "quote_requests", "quote_items", "orders", "order_items"];

it("cualquiera lee el catálogo, sin sesión, pero no las cotizaciones de otros", async () => {
  expect((await as(null, "select * from products")).length).toBeGreaterThan(20);
  expect((await as(null, "select * from stores")).length).toBe(5);
  for (const user of [null, BETO]) {
    expect(await as(user, "select * from offers where user_id is not null")).toEqual([]);
    expect(await as(user, "select * from product_compatibility where offer_id = 'de-ana'")).toEqual([]);
  }
  expect(await as(ANA, "select * from offers where id = 'de-ana'")).toHaveLength(1);
});

it.each(PERSONAL)("%s: la dueña lo ve, otra persona no, y sin sesión está prohibido", async (table) => {
  expect(await as(ANA, `select * from ${table}`)).toHaveLength(1);
  const key = table === "profiles" ? "id" : "user_id";
  const seen = await as(BETO, `select * from ${table}`);
  // Beto tiene su propio perfil y sus preferencias, nada más
  expect(seen.filter((r) => r[key] !== BETO)).toEqual([]);
  await expect(as(null, `select * from ${table}`)).rejects.toThrow(/permission denied/);
});

it("nadie modifica lo ajeno ni el catálogo", async () => {
  expect(await as(BETO, "update vehicles set nickname = 'x' returning id")).toEqual([]);
  expect(await as(BETO, "delete from vehicles returning id")).toEqual([]);
  await expect(as(BETO, `insert into quote_requests (vehicle_id) values ('${CAR}')`)).rejects.toThrow();
  await expect(as(BETO, `insert into reminders (id, vehicle_id, kind) values ('z', '${CAR}', 'permiso')`)).rejects.toThrow(/row-level security/);
  await expect(as(BETO, `insert into vehicles (user_id, plate, make, model, year, color, workshop) values ('${ANA}', 'BBCD33', 'a', 'b', 2018, '#000000', 'X')`)).rejects.toThrow(/row-level security/);
  await expect(as(BETO, "insert into offers (product_id, store_id, price, price_includes_vat) values ('capo', 'comauto', 1, true)")).rejects.toThrow(/row-level security/);
  await expect(as(BETO, "insert into product_compatibility (offer_id, fitment) values ('de-ana', '{}')")).rejects.toThrow();
  for (const sql of ["update offers set price = 1", "delete from products", "update stores set name = 'x'"]) {
    await expect(as(BETO, sql), sql).rejects.toThrow(/permission denied/);
  }
});

it("borrar mis datos elimina todo lo mío y nada de otros", async () => {
  await expect(as(null, "select delete_my_data()")).rejects.toThrow(/permission denied/);
  await as(ANA, "select delete_my_data()");
  for (const table of PERSONAL) {
    const { rows } = await db.query(`select * from ${table}`);
    expect(rows, table).toHaveLength(table === "profiles" || table === "preferences" ? 1 : 0);
  }
  expect((await db.query("select * from offers where user_id is not null")).rows).toEqual([]);
});
