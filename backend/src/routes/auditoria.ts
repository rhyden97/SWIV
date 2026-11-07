import { Hono } from "hono";
import {
  auditRecordInputSchema,
  countUpdateSchema,
  type Area,
  type AuditRecord,
  type CountTask,
  type Role,
} from "../../../src/lib/contracts";
import { all, first, nowIso, run } from "../db/helpers";
import type { AppBindings } from "../env";
import { jsonError, validationError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const auditRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "almacen", "ventas", "visitante"];
const WRITE: Role[] = ["administrador", "almacen"];

auditRoutes.get("/areas", requireAuth, requireRole(READ), async (c) => {
  const rows = await all<Area>(
    c.env.DB,
    "SELECT id, nombre, descripcion, responsable FROM areas_almacen ORDER BY nombre",
  );
  return c.json(rows);
});

auditRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const rows = await all<AuditRecord>(
    c.env.DB,
    `SELECT r.id, r.area_id AS areaId, a.nombre AS areaNombre, r.fecha, r.puntaje,
            r.observaciones, r.evidencia_key AS evidenciaNombre,
            r.usuario_id AS usuarioId, u.nombre AS usuarioNombre
     FROM registros_5s r
     JOIN areas_almacen a ON a.id = r.area_id
     JOIN usuarios u ON u.id = r.usuario_id
     ORDER BY r.fecha DESC LIMIT 100`,
  );
  return c.json(rows);
});

auditRoutes.post("/", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = auditRecordInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const area = await first<{ id: string; nombre: string }>(
    c.env.DB,
    "SELECT id, nombre FROM areas_almacen WHERE id = ?",
    parsed.data.areaId,
  );
  if (!area) return jsonError(c, 404, "not_found", "Área no encontrada.");

  const user = c.get("user");
  const record: AuditRecord = {
    ...parsed.data,
    id: `ar_${crypto.randomUUID().slice(0, 8)}`,
    areaNombre: area.nombre,
    fecha: nowIso(),
    usuarioId: user.sub,
    usuarioNombre: user.nombre,
  };

  await run(
    c.env.DB,
    `INSERT INTO registros_5s (id, area_id, puntaje, observaciones, evidencia_key, usuario_id, fecha)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    record.id,
    record.areaId,
    record.puntaje,
    record.observaciones,
    record.evidenciaNombre,
    record.usuarioId,
    record.fecha,
  );

  return c.json(record, 201);
});

auditRoutes.get("/conteos", requireAuth, requireRole(READ), async (c) => {
  const rows = await all<CountTask>(
    c.env.DB,
    `SELECT t.id, t.producto_id AS productoId, p.nombre AS productoNombre, p.sku,
            t.area_id AS areaId, a.nombre AS areaNombre,
            t.stock_sistema AS stockSistema, t.stock_contado AS stockContado, t.estado
     FROM tareas_conteo t
     JOIN productos p ON p.id = t.producto_id
     JOIN areas_almacen a ON a.id = t.area_id
     ORDER BY t.estado, p.nombre`,
  );
  return c.json(rows);
});

auditRoutes.put("/conteos/:id", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = countUpdateSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const db = c.env.DB;
  const task = await first<CountTask>(
    db,
    `SELECT t.id, t.producto_id AS productoId, p.nombre AS productoNombre, p.sku,
            t.area_id AS areaId, a.nombre AS areaNombre,
            t.stock_sistema AS stockSistema, t.stock_contado AS stockContado, t.estado
     FROM tareas_conteo t
     JOIN productos p ON p.id = t.producto_id
     JOIN areas_almacen a ON a.id = t.area_id
     WHERE t.id = ?`,
    c.req.param("id"),
  );
  if (!task) return jsonError(c, 404, "not_found", "Tarea de conteo no encontrada.");

  const difference = parsed.data.stockContado - task.stockSistema;
  const user = c.get("user");
  const fecha = nowIso();

  const statements = [
    db
      .prepare("UPDATE tareas_conteo SET stock_contado = ?, estado = 'completado' WHERE id = ?")
      .bind(parsed.data.stockContado, task.id),
  ];

  if (difference !== 0) {
    statements.push(
      db
        .prepare(
          "UPDATE productos SET stock_actual = MAX(0, stock_actual + ?), actualizado_en = ? WHERE id = ?",
        )
        .bind(difference, fecha, task.productoId),
      db
        .prepare(
          `INSERT INTO movimientos_inventario
             (id, producto_id, tipo, cantidad, stock_resultante, motivo, usuario_id, fecha)
           VALUES (?, ?, 'ajuste', ?, (SELECT stock_actual FROM productos WHERE id = ?), ?, ?, ?)`,
        )
        .bind(
          `m_${crypto.randomUUID().slice(0, 8)}`,
          task.productoId,
          difference,
          task.productoId,
          `Ajuste por conteo ${task.areaNombre}`,
          user.sub,
          fecha,
        ),
    );
  }

  await db.batch(statements);
  return c.json({ ...task, stockContado: parsed.data.stockContado, estado: "completado" });
});
