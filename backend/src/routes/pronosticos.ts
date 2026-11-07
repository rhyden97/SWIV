import { Hono } from "hono";
import type { Forecast, ForecastPoint, Role } from "../../../src/lib/contracts";
import { addDays, all, isoDate, first } from "../db/helpers";
import type { AppBindings } from "../env";
import { jsonError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const forecastRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "visitante"];
const HISTORY_DAYS = 45;

interface DailyRow {
  fecha: string;
  cantidad: number;
}

function movingAverage(values: number[], window: number): number {
  const slice = values.slice(-window);
  if (slice.length === 0) return 0;
  return slice.reduce((sum, value) => sum + value, 0) / slice.length;
}

async function computeForecast(
  db: D1Database,
  product: { id: string; nombre: string; sku: string },
): Promise<Forecast> {
  const start = isoDate(addDays(new Date(), -HISTORY_DAYS));
  const rows = await all<DailyRow>(
    db,
    `SELECT substr(v.fecha, 1, 10) AS fecha, SUM(vi.cantidad) AS cantidad
     FROM venta_items vi JOIN ventas v ON v.id = vi.venta_id
     WHERE vi.producto_id = ? AND substr(v.fecha, 1, 10) >= ?
     GROUP BY substr(v.fecha, 1, 10)`,
    product.id,
    start,
  );
  const byDay = new Map(rows.map((row) => [row.fecha, Number(row.cantidad)]));
  const values: number[] = [];
  for (let index = HISTORY_DAYS - 1; index >= 0; index -= 1) {
    values.push(byDay.get(isoDate(addDays(new Date(), -index))) ?? 0);
  }

  const recent = movingAverage(values, 7);
  const previous = movingAverage(values.slice(0, -7), 7);
  const rawTrend = previous > 0 ? (recent - previous) / previous : recent > 0 ? 0.15 : 0;
  const trend = Math.max(-0.3, Math.min(0.3, rawTrend));
  const baseline = Math.max((recent + movingAverage(values, 21)) / 2, 0.2);

  const historial: ForecastPoint[] = values.map((cantidad, index) => ({
    fecha: isoDate(addDays(new Date(), -(HISTORY_DAYS - 1 - index))),
    cantidad,
  }));

  const pronostico: ForecastPoint[] = Array.from({ length: 14 }, (_, index) => ({
    fecha: isoDate(addDays(new Date(), index + 1)),
    cantidad: Number((baseline * (1 + trend * ((index + 1) / 14))).toFixed(1)),
  }));

  const totalSold = values.reduce((sum, value) => sum + value, 0);

  return {
    productoId: product.id,
    nombre: product.nombre,
    sku: product.sku,
    historial,
    pronostico,
    tendencia: Number((trend * 100).toFixed(1)),
    promedioDiario: Number(baseline.toFixed(2)),
    confianza: totalSold >= 40 ? "alta" : totalSold >= 12 ? "media" : "baja",
  };
}

forecastRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const db = c.env.DB;
  const productoId = c.req.query("productoId");

  if (productoId) {
    const product = await first<{ id: string; nombre: string; sku: string }>(
      db,
      "SELECT id, nombre, sku FROM productos WHERE id = ? AND activo = 1",
      productoId,
    );
    if (!product) return jsonError(c, 404, "not_found", "Producto no encontrado.");
    return c.json(await computeForecast(db, product));
  }

  const products = await all<{ id: string; nombre: string; sku: string }>(
    db,
    `SELECT id, nombre, sku FROM productos WHERE activo = 1
     ORDER BY clasificacion_abc ASC, nombre ASC LIMIT 8`,
  );

  const forecasts: Forecast[] = [];
  for (const product of products) {
    forecasts.push(await computeForecast(db, product));
  }
  return c.json(forecasts);
});
