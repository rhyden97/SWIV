import { Hono } from "hono";
import { supplierInputSchema, type Role } from "../../../src/lib/contracts";
import { all, first, run } from "../db/helpers";
import { SUPPLIER_COLUMNS, like, mapSupplier, type SupplierRow } from "../db/rows";
import type { AppBindings } from "../env";
import { jsonError, validationError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const supplierRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "almacen", "ventas", "visitante"];
const WRITE: Role[] = ["administrador", "almacen"];

supplierRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const q = c.req.query("q")?.trim() ?? "";
  const params: unknown[] = [];
  let sql = `SELECT ${SUPPLIER_COLUMNS} FROM proveedores WHERE activo = 1`;
  if (q) {
    sql += " AND (nombre LIKE ? OR contacto LIKE ? OR email LIKE ?)";
    params.push(like(q), like(q), like(q));
  }
  const rows = await all<SupplierRow>(c.env.DB, `${sql} ORDER BY nombre LIMIT 200`, ...params);
  return c.json(rows.map(mapSupplier));
});

supplierRoutes.post("/", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = supplierInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const id = `s_${crypto.randomUUID().slice(0, 8)}`;
  const input = parsed.data;
  await run(
    c.env.DB,
    `INSERT INTO proveedores (id, nombre, contacto, telefono, email, direccion, lead_time_dias, activo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.nombre,
    input.contacto,
    input.telefono,
    input.email,
    input.direccion,
    input.leadTimeDias,
    input.activo ? 1 : 0,
  );
  const row = await first<SupplierRow>(
    c.env.DB,
    `SELECT ${SUPPLIER_COLUMNS} FROM proveedores WHERE id = ?`,
    id,
  );
  return c.json(mapSupplier(row!), 201);
});

supplierRoutes.put("/:id", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = supplierInputSchema.partial().safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const existing = await first<SupplierRow>(
    c.env.DB,
    `SELECT ${SUPPLIER_COLUMNS} FROM proveedores WHERE id = ?`,
    c.req.param("id"),
  );
  if (!existing) return jsonError(c, 404, "not_found", "Proveedor no encontrado.");

  const merged = { ...mapSupplier(existing), ...parsed.data };
  await run(
    c.env.DB,
    `UPDATE proveedores SET nombre = ?, contacto = ?, telefono = ?, email = ?,
       direccion = ?, lead_time_dias = ?, activo = ? WHERE id = ?`,
    merged.nombre,
    merged.contacto,
    merged.telefono,
    merged.email,
    merged.direccion,
    merged.leadTimeDias,
    merged.activo ? 1 : 0,
    merged.id,
  );
  return c.json(merged);
});

supplierRoutes.delete("/:id", requireAuth, requireRole(WRITE), async (c) => {
  const result = await run(
    c.env.DB,
    "UPDATE proveedores SET activo = 0 WHERE id = ?",
    c.req.param("id"),
  );
  if (!result.meta.changes) return jsonError(c, 404, "not_found", "Proveedor no encontrado.");
  return c.body(null, 204);
});
