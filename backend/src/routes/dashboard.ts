import { Hono } from "hono";
import type { Dashboard, Role, SalesPoint, StockAlert } from "../../../src/lib/contracts";
import { addDays, all, first, isoDate } from "../db/helpers";
import type { AppBindings } from "../env";
import { requireAuth, requireRole } from "../middleware/auth";

export const dashboardRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "almacen", "ventas", "visitante"];

interface ProductAlertRow {
  id: string;
  nombre: string;
  sku: string;
  stockActual: number;
  stockMinimo: number;
  puntoReorden: number;
  clasificacionAbc: "A" | "B" | "C";
}

dashboardRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const db = c.env.DB;
  const daysParam = Number(c.req.query("days") ?? 30);
  const days = Number.isFinite(daysParam) ? Math.min(90, Math.max(7, daysParam)) : 30;

  const now = new Date();
  const startCurrent = isoDate(addDays(now, -days));
  const startPrevious = isoDate(addDays(now, -days * 2));

  const current = await first<{ total: number | null; ordenes: number }>(
    db,
    "SELECT SUM(total) AS total, COUNT(*) AS ordenes FROM ventas WHERE substr(fecha, 1, 10) >= ?",
    startCurrent,
  );
  const previous = await first<{ total: number | null }>(
    db,
    "SELECT SUM(total) AS total FROM ventas WHERE substr(fecha, 1, 10) >= ? AND substr(fecha, 1, 10) < ?",
    startPrevious,
    startCurrent,
  );

  const ventasMes = Number(current?.total ?? 0);
  const ventasMesAnterior = Number(previous?.total ?? 0);
  const crecimiento =
    ventasMesAnterior > 0
      ? Number((((ventasMes - ventasMesAnterior) / ventasMesAnterior) * 100).toFixed(1))
      : 0;

  const grouped = await all<{ fecha: string; total: number; ordenes: number }>(
    db,
    `SELECT substr(fecha, 1, 10) AS fecha, SUM(total) AS total, COUNT(*) AS ordenes
     FROM ventas WHERE substr(fecha, 1, 10) >= ?
     GROUP BY substr(fecha, 1, 10)`,
    startCurrent,
  );
  const byDay = new Map(grouped.map((row) => [row.fecha, row]));

  const serie: SalesPoint[] = [];
  for (let index = days - 1; index >= 0; index -= 1) {
    const key = isoDate(addDays(now, -index));
    const entry = byDay.get(key);
    serie.push({
      fecha: key,
      total: Number(entry?.total ?? 0),
      ordenes: Number(entry?.ordenes ?? 0),
    });
  }

  const alertRows = await all<ProductAlertRow>(
    db,
    `SELECT id, nombre, sku, stock_actual AS stockActual, stock_minimo AS stockMinimo,
            punto_reorden AS puntoReorden, clasificacion_abc AS clasificacionAbc
     FROM productos
     WHERE activo = 1 AND stock_actual <= punto_reorden
     ORDER BY stock_actual ASC, nombre ASC`,
  );

  const alertas: StockAlert[] = alertRows.map((row) => {
    const severidad: StockAlert["severidad"] =
      row.stockActual === 0 ? "critica" : row.stockActual <= row.stockMinimo ? "alta" : "media";
    return {
      id: `al_${row.id}`,
      productoId: row.id,
      nombre: row.nombre,
      sku: row.sku,
      severidad,
      clasificacionAbc: row.clasificacionAbc,
      mensaje:
        row.stockActual === 0
          ? "Sin stock disponible. Reponer antes del próximo turno."
          : `Stock ${row.stockActual} bajo el punto de reorden (${row.puntoReorden}).`,
    };
  });

  const expiring = await all<{
    id: string;
    productoId: string;
    nombre: string;
    lote: string;
    cantidad: number;
    venceEn: string;
  }>(
    db,
    `SELECT l.id, l.producto_id AS productoId, p.nombre, l.lote, l.cantidad, l.vence_en AS venceEn
     FROM lotes_producto l JOIN productos p ON p.id = l.producto_id
     WHERE l.vence_en <= date('now', '+45 day')
     ORDER BY l.vence_en ASC LIMIT 5`,
  );

  const vencimientos = expiring.map((lot) => {
    const target = new Date(`${lot.venceEn}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return {
      ...lot,
      diasRestantes: Math.round((target.getTime() - today.getTime()) / 86_400_000),
    };
  });

  const counts = await first<{
    ordenesAbiertas: number;
    agotados: number;
    valorInventario: number | null;
    productosActivos: number;
  }>(
    db,
    `SELECT
       (SELECT COUNT(*) FROM ordenes_compra WHERE estado NOT IN ('recibida', 'cancelada')) AS ordenesAbiertas,
       (SELECT COUNT(*) FROM productos WHERE activo = 1 AND stock_actual = 0) AS agotados,
       (SELECT SUM(stock_actual * costo_unitario) FROM productos WHERE activo = 1) AS valorInventario,
       (SELECT COUNT(*) FROM productos WHERE activo = 1) AS productosActivos`,
  );

  const payload: Dashboard = {
    ventasMes: Number(ventasMes.toFixed(2)),
    ventasMesAnterior: Number(ventasMesAnterior.toFixed(2)),
    crecimientoVentas: crecimiento,
    ordenesAbiertas: Number(counts?.ordenesAbiertas ?? 0),
    alertasStock: alertas.length,
    agotados: Number(counts?.agotados ?? 0),
    valorInventario: Number(Number(counts?.valorInventario ?? 0).toFixed(2)),
    ticketPromedio:
      Number(current?.ordenes ?? 0) > 0
        ? Number((ventasMes / Number(current?.ordenes)).toFixed(2))
        : 0,
    productosActivos: Number(counts?.productosActivos ?? 0),
    serie,
    alertas: alertas.slice(0, 6),
    vencimientos,
  };

  return c.json(payload);
});
