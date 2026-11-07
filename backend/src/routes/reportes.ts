import { Hono } from "hono";
import { isoDateSchema, type Report, type Role } from "../../../src/lib/contracts";
import { all, first, isoDate, nowIso } from "../db/helpers";
import type { AppBindings } from "../env";
import { jsonError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const reportRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "visitante"];

reportRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const hastaParam = c.req.query("hasta") ?? isoDate(new Date());
  const hasta = isoDateSchema.safeParse(hastaParam);
  if (!hasta.success) {
    return jsonError(c, 400, "validation", "Fecha final inválida.", { hasta: "YYYY-MM-DD" });
  }

  const start = new Date(`${hasta.data}T00:00:00`);
  start.setDate(start.getDate() - 29);
  const desdeParam = c.req.query("desde") ?? isoDate(start);
  const desde = isoDateSchema.safeParse(desdeParam);
  if (!desde.success) {
    return jsonError(c, 400, "validation", "Fecha inicial inválida.", { desde: "YYYY-MM-DD" });
  }

  const db = c.env.DB;
  const totals = await first<{ total: number | null; ordenes: number }>(
    db,
    `SELECT SUM(total) AS total, COUNT(*) AS ordenes FROM ventas
     WHERE substr(fecha, 1, 10) BETWEEN ? AND ?`,
    desde.data,
    hasta.data,
  );

  const porDia = await all<{ fecha: string; total: number; ordenes: number }>(
    db,
    `SELECT substr(fecha, 1, 10) AS fecha, SUM(total) AS total, COUNT(*) AS ordenes
     FROM ventas WHERE substr(fecha, 1, 10) BETWEEN ? AND ?
     GROUP BY substr(fecha, 1, 10) ORDER BY fecha`,
    desde.data,
    hasta.data,
  );

  const porMetodo = await all<{ metodo: string; total: number; ordenes: number }>(
    db,
    `SELECT metodo_pago AS metodo, SUM(total) AS total, COUNT(*) AS ordenes
     FROM ventas WHERE substr(fecha, 1, 10) BETWEEN ? AND ?
     GROUP BY metodo_pago`,
    desde.data,
    hasta.data,
  );

  const topProductos = await all<{
    productoId: string;
    nombre: string;
    sku: string;
    cantidad: number;
    total: number;
  }>(
    db,
    `SELECT vi.producto_id AS productoId, vi.nombre, vi.sku,
            SUM(vi.cantidad) AS cantidad, SUM(vi.subtotal) AS total
     FROM venta_items vi JOIN ventas v ON v.id = vi.venta_id
     WHERE substr(v.fecha, 1, 10) BETWEEN ? AND ?
     GROUP BY vi.producto_id
     ORDER BY total DESC LIMIT 8`,
    desde.data,
    hasta.data,
  );

  const totalVendido = Number(totals?.total ?? 0);
  const ordenes = Number(totals?.ordenes ?? 0);

  const payload: Report = {
    desde: desde.data,
    hasta: hasta.data,
    totalVendido: Number(totalVendido.toFixed(2)),
    ordenes,
    ticketPromedio: ordenes > 0 ? Number((totalVendido / ordenes).toFixed(2)) : 0,
    porMetodoPago: porMetodo.map((row) => ({
      metodo: row.metodo,
      total: Number(row.total.toFixed(2)),
      ordenes: Number(row.ordenes),
    })),
    porDia: porDia.map((row) => ({
      fecha: row.fecha,
      total: Number(row.total.toFixed(2)),
      ordenes: Number(row.ordenes),
    })),
    topProductos: topProductos.map((row) => ({
      ...row,
      cantidad: Number(row.cantidad),
      total: Number(row.total.toFixed(2)),
    })),
    generadoEn: nowIso(),
  };

  return c.json(payload);
});
