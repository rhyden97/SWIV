/** Helpers mínimos sobre D1: filas tipadas, primera fila y batch atómico. */

export async function all<T>(
  db: D1Database,
  sql: string,
  ...params: unknown[]
): Promise<T[]> {
  const { results } = await db
    .prepare(sql)
    .bind(...params)
    .all<T>();
  return results ?? [];
}

export async function first<T>(
  db: D1Database,
  sql: string,
  ...params: unknown[]
): Promise<T | null> {
  return (await db
    .prepare(sql)
    .bind(...params)
    .first<T>()) ?? null;
}

export async function run(
  db: D1Database,
  sql: string,
  ...params: unknown[]
): Promise<D1Result> {
  return db
    .prepare(sql)
    .bind(...params)
    .run();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Próximo correlativo de folio: V-0001, OC-0001. */
export async function nextFolio(
  db: D1Database,
  table: "ventas" | "ordenes_compra",
  prefix: "V" | "OC",
): Promise<string> {
  const row = await first<{ n: number | null }>(
    db,
    `SELECT MAX(CAST(substr(folio, ${prefix.length + 2}) AS INTEGER)) AS n FROM ${table}`,
  );
  const next = (row?.n ?? 0) + 1;
  return `${prefix}-${String(next).padStart(4, "0")}`;
}
