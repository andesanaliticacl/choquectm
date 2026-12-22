/**
 * Guarda de a uno y en orden: la lista de un auto no puede llegar antes que el auto.
 * Con la misma `key`, solo se guarda la versión más nueva (por ejemplo, al escribir una nota letra por letra).
 */
export function createSaveQueue() {
  let tail: Promise<unknown> = Promise.resolve();
  const latest = new Map<string, number>();
  return (job: () => Promise<unknown>, key?: string): Promise<unknown> => {
    const version = key ? (latest.get(key) ?? 0) + 1 : 0;
    if (key) latest.set(key, version);
    const run = tail.then(() => (key && latest.get(key) !== version ? undefined : job()));
    tail = run.catch(() => undefined);
    return run;
  };
}
