import { expect, it } from "vitest";
import { createSaveQueue } from "@/utils/save-queue";

it("guarda en orden, salta versiones viejas y sigue después de un error", async () => {
  const enqueue = createSaveQueue();
  const log: string[] = [];
  const job = (name: string, ms = 0) => async () => { await new Promise((r) => setTimeout(r, ms)); log.push(name); };
  const failed = enqueue(async () => { throw new Error("sin red"); });
  await expect(failed).rejects.toThrow("sin red");
  await Promise.all([enqueue(job("auto", 20)), enqueue(job("lista 1"), "lista"), enqueue(job("lista 2"), "lista"), enqueue(job("perfil"), "perfil")]);
  expect(log).toEqual(["auto", "lista 2", "perfil"]);
});
