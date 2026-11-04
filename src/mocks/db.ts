import type {
  Dashboard,
  Forecast,
  Product,
  Report,
  Sale,
  SalesPoint,
  StockAlert,
} from "@/lib/contracts";
import { buildSeedDb } from "./seed";
import type { InMemoryDb } from "./types";

let db: InMemoryDb = buildSeedDb();

export function getDb(): InMemoryDb {
  return db;
}

export function resetDb(): void {
  db = buildSeedDb();
}

export function nextId(prefix: string, items: Array<{ id: string }>): string {
  const max = items.reduce((acc, item) => {
    const numeric = Number(item.id.replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(acc, numeric) : acc;
  }, 0);
  return `${prefix}_${String(max + 1).padStart(3, "0")}`;
}

export function nextFolio(prefix: string, items: Array<{ folio: string }>): string {
  const max = items.reduce((acc, item) => {
    const numeric = Number(item.folio.replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(acc, numeric) : acc;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(4, "0")}`;
}

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);
}

export function dailySeries(sales: Sale[], days: number, end = new Date()): SalesPoint[] {
  const points: SalesPoint[] = [];
  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date(end);
    date.setDate(date.getDate() - index);
    const key = isoDate(date);
    const sameDay = sales.filter((sale) => sale.fecha.slice(0, 10) === key);
    points.push({
      fecha: key,
      total: Number(sameDay.reduce((sum, sale) => sum + sale.total, 0).toFixed(2)),
      ordenes: sameDay.length,
    });
  }
  return points;
}

function buildAlerts(): StockAlert[] {
  return getDb()
    .products.filter((product) => product.activo && product.stockActual <= product.puntoReorden)
    .sort((a, b) => a.stockActual - b.stockActual)
    .map((product) => {
      const agotado = product.stockActual === 0;
      const bajoMinimo = product.stockActual <= product.stockMinimo;
      const severidad: StockAlert["severidad"] = agotado
        ? "critica"
        : bajoMinimo
          ? "alta"
          : "media";

      return {
        id: `al_${product.id}`,
        productoId: product.id,
        nombre: product.nombre,
        sku: product.sku,
        severidad,
        clasificacionAbc: product.clasificacionAbc,
        mensaje: agotado
          ? "Sin stock disponible. Reponer antes del próximo turno."
          : `Stock ${product.stockActual} bajo el punto de reorden (${product.puntoReorden}).`,
      };
    });
}

export function buildDashboard(days = 30): Dashboard {
  const current = getDb();
  const series = dailySeries(current.sales, days);

  const now = new Date();
  const startCurrent = new Date(now);
  startCurrent.setDate(startCurrent.getDate() - days);
  const startPrevious = new Date(now);
  startPrevious.setDate(startPrevious.getDate() - days * 2);

  const ventasMes = current.sales
    .filter((sale) => new Date(sale.fecha) >= startCurrent)
    .reduce((sum, sale) => sum + sale.total, 0);
  const ventasMesAnterior = current.sales
    .filter((sale) => new Date(sale.fecha) >= startPrevious && new Date(sale.fecha) < startCurrent)
    .reduce((sum, sale) => sum + sale.total, 0);

  const crecimiento =
    ventasMesAnterior > 0
      ? Number((((ventasMes - ventasMesAnterior) / ventasMesAnterior) * 100).toFixed(1))
      : 0;

  const alertas = buildAlerts();
  const ordenesAbiertas = current.purchases.filter(
    (purchase) => purchase.estado !== "recibida" && purchase.estado !== "cancelada",
  ).length;

  const vencimientos = current.lots
    .map((lot) => {
      const product = current.products.find((item) => item.id === lot.productoId);
      return {
        id: lot.id,
        productoId: lot.productoId,
        nombre: product?.nombre ?? "Producto",
        lote: lot.lote,
        cantidad: lot.cantidad,
        venceEn: lot.venceEn,
        diasRestantes: daysBetween(new Date(), new Date(`${lot.venceEn}T00:00:00`)),
      };
    })
    .filter((lot) => lot.diasRestantes <= 45)
    .sort((a, b) => a.diasRestantes - b.diasRestantes);

  const monthOrders = current.sales.filter((sale) => new Date(sale.fecha) >= startCurrent);

  return {
    ventasMes: Number(ventasMes.toFixed(2)),
    ventasMesAnterior: Number(ventasMesAnterior.toFixed(2)),
    crecimientoVentas: crecimiento,
    ordenesAbiertas,
    alertasStock: alertas.length,
    agotados: current.products.filter((product) => product.activo && product.stockActual === 0).length,
    valorInventario: Number(
      current.products
        .reduce((sum, product) => sum + product.stockActual * product.costoUnitario, 0)
        .toFixed(2),
    ),
    ticketPromedio:
      monthOrders.length > 0 ? Number((ventasMes / monthOrders.length).toFixed(2)) : 0,
    productosActivos: current.products.filter((product) => product.activo).length,
    serie: series,
    alertas: alertas.slice(0, 6),
    vencimientos: vencimientos.slice(0, 5),
  };
}

function quantityByProduct(sales: Sale[], productId: string, days: number): number[] {
  const quantities: number[] = [];
  const today = startOfDay(new Date());

  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date(today);
    date.setDate(date.getDate() - index);
    const key = isoDate(date);
    const total = sales
      .filter((sale) => sale.fecha.slice(0, 10) === key)
      .flatMap((sale) => sale.items)
      .filter((item) => item.productoId === productId)
      .reduce((sum, item) => sum + item.cantidad, 0);
    quantities.push(total);
  }

  return quantities;
}

function movingAverage(values: number[], window: number): number {
  const slice = values.slice(-window);
  if (slice.length === 0) return 0;
  return slice.reduce((sum, value) => sum + value, 0) / slice.length;
}

export function buildForecast(productId: string): Forecast | null {
  const product = getDb().products.find((item) => item.id === productId);
  if (!product) return null;

  const sales = getDb().sales;
  const historyDays = 45;
  const historyValues = quantityByProduct(sales, product.id, historyDays);
  const historial = historyValues.map((cantidad, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (historyDays - 1 - index));
    return { fecha: isoDate(date), cantidad };
  });

  const recent = movingAverage(historyValues, 7);
  const previous = movingAverage(historyValues.slice(0, -7), 7);
  const rawTrend = previous > 0 ? (recent - previous) / previous : recent > 0 ? 0.15 : 0;
  // Se acota la tendencia: una semana atípica no debe proyectar ±100 %.
  const trend = Math.max(-0.3, Math.min(0.3, rawTrend));
  // Base suavizada: mitad semana reciente, mitad tres semanas.
  const baseline = Math.max((recent + movingAverage(historyValues, 21)) / 2, 0.2);

  const pronostico = Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index + 1);
    const decay = 1 + trend * ((index + 1) / 14);
    return {
      fecha: isoDate(date),
      cantidad: Number(Math.max(0, baseline * decay).toFixed(1)),
    };
  });

  const totalSold = historyValues.reduce((sum, value) => sum + value, 0);
  const confidence: Forecast["confianza"] =
    totalSold >= 40 ? "alta" : totalSold >= 12 ? "media" : "baja";

  return {
    productoId: product.id,
    nombre: product.nombre,
    sku: product.sku,
    historial,
    pronostico,
    tendencia: Number((trend * 100).toFixed(1)),
    promedioDiario: Number(baseline.toFixed(2)),
    confianza: confidence,
  };
}

export function buildForecasts(): Forecast[] {
  const products = [...getDb().products]
    .filter((product) => product.activo)
    .sort((a, b) => a.clasificacionAbc.localeCompare(b.clasificacionAbc))
    .slice(0, 8);

  return products
    .map((product) => buildForecast(product.id))
    .filter((forecast): forecast is Forecast => forecast !== null);
}

export function buildReport(desde: string, hasta: string): Report {
  const sales = getDb().sales.filter((sale) => {
    const day = sale.fecha.slice(0, 10);
    return day >= desde && day <= hasta;
  });

  const totalVendido = sales.reduce((sum, sale) => sum + sale.total, 0);
  const byMethod = new Map<string, { total: number; ordenes: number }>();
  const byProduct = new Map<string, { nombre: string; sku: string; cantidad: number; total: number }>();
  const byDay = new Map<string, { total: number; ordenes: number }>();

  for (const sale of sales) {
    const method = byMethod.get(sale.metodoPago) ?? { total: 0, ordenes: 0 };
    byMethod.set(sale.metodoPago, {
      total: method.total + sale.total,
      ordenes: method.ordenes + 1,
    });

    const day = sale.fecha.slice(0, 10);
    const dayEntry = byDay.get(day) ?? { total: 0, ordenes: 0 };
    byDay.set(day, { total: dayEntry.total + sale.total, ordenes: dayEntry.ordenes + 1 });

    for (const item of sale.items) {
      const entry = byProduct.get(item.productoId) ?? {
        nombre: item.nombre,
        sku: item.sku,
        cantidad: 0,
        total: 0,
      };
      byProduct.set(item.productoId, {
        ...entry,
        cantidad: entry.cantidad + item.cantidad,
        total: entry.total + item.subtotal,
      });
    }
  }

  const start = new Date(`${desde}T00:00:00`);
  const end = new Date(`${hasta}T00:00:00`);
  const days = Math.max(1, daysBetween(start, end) + 1);
  const porDia: SalesPoint[] = [];

  for (let index = 0; index < days; index += 1) {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    const key = isoDate(date);
    const entry = byDay.get(key) ?? { total: 0, ordenes: 0 };
    porDia.push({ fecha: key, total: Number(entry.total.toFixed(2)), ordenes: entry.ordenes });
  }

  return {
    desde,
    hasta,
    totalVendido: Number(totalVendido.toFixed(2)),
    ordenes: sales.length,
    ticketPromedio: sales.length > 0 ? Number((totalVendido / sales.length).toFixed(2)) : 0,
    porMetodoPago: [...byMethod.entries()].map(([metodo, value]) => ({
      metodo,
      total: Number(value.total.toFixed(2)),
      ordenes: value.ordenes,
    })),
    porDia,
    topProductos: [...byProduct.entries()]
      .map(([productoId, value]) => ({
        productoId,
        nombre: value.nombre,
        sku: value.sku,
        cantidad: value.cantidad,
        total: Number(value.total.toFixed(2)),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8),
    generadoEn: new Date().toISOString(),
  };
}

export function upsertProductStock(product: Product, delta: number, reason: string, userId: string): void {
  product.stockActual = Math.max(0, product.stockActual + delta);
  product.actualizadoEn = new Date().toISOString();
  getDb().movements.unshift({
    id: nextId("m", getDb().movements),
    productoId: product.id,
    productoNombre: product.nombre,
    tipo: delta >= 0 ? "entrada" : "salida",
    cantidad: delta,
    stockResultante: product.stockActual,
    motivo: reason,
    fecha: new Date().toISOString(),
    usuarioId: userId,
  });
}
