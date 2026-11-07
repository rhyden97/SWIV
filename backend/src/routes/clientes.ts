import { Hono } from "hono";
import { customerInputSchema, type Role } from "../../../src/lib/contracts";
import { all, first, nowIso, run } from "../db/helpers";
import { CUSTOMER_COLUMNS, like, mapCustomer, type CustomerRow } from "../db/rows";
import type { AppBindings } from "../env";
import { jsonError, validationError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const customerRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "almacen", "ventas", "visitante"];
const WRITE: Role[] = ["administrador", "ventas"];

customerRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const q = c.req.query("q")?.trim() ?? "";
  const params: unknown[] = [];
  let sql = `SELECT ${CUSTOMER_COLUMNS} FROM clientes WHERE activo = 1`;
  if (q) {
    sql += " AND (nombre LIKE ? OR email LIKE ? OR telefono LIKE ?)";
    params.push(like(q), like(q), like(q));
  }
  const rows = await all<CustomerRow>(c.env.DB, `${sql} ORDER BY nombre LIMIT 300`, ...params);
  return c.json(rows.map(mapCustomer));
});

customerRoutes.post("/", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = customerInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const id = `c_${crypto.randomUUID().slice(0, 8)}`;
  const input = parsed.data;
  await run(
    c.env.DB,
    `INSERT INTO clientes (id, nombre, telefono, email, direccion, activo, creado_en)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.nombre,
    input.telefono,
    input.email,
    input.direccion,
    input.activo ? 1 : 0,
    nowIso(),
  );

  const row = await first<CustomerRow>(
    c.env.DB,
    `SELECT ${CUSTOMER_COLUMNS} FROM clientes WHERE id = ?`,
    id,
  );
  return c.json(mapCustomer(row!), 201);
});

customerRoutes.put("/:id", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = customerInputSchema.partial().safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const existing = await first<CustomerRow>(
    c.env.DB,
    `SELECT ${CUSTOMER_COLUMNS} FROM clientes WHERE id = ?`,
    c.req.param("id"),
  );
  if (!existing) return jsonError(c, 404, "not_found", "Cliente no encontrado.");

  const merged = { ...mapCustomer(existing), ...parsed.data };
  await run(
    c.env.DB,
    `UPDATE clientes SET nombre = ?, telefono = ?, email = ?, direccion = ?, activo = ? WHERE id = ?`,
    merged.nombre,
    merged.telefono,
    merged.email,
    merged.direccion,
    merged.activo ? 1 : 0,
    merged.id,
  );
  return c.json(merged);
});

customerRoutes.delete("/:id", requireAuth, requireRole(WRITE), async (c) => {
  const result = await run(
    c.env.DB,
    "UPDATE clientes SET activo = 0 WHERE id = ?",
    c.req.param("id"),
  );
  if (!result.meta.changes) return jsonError(c, 404, "not_found", "Cliente no encontrado.");
  return c.body(null, 204);
});
