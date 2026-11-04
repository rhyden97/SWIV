import { z } from "zod";
import { isoDateSchema, isoDateTimeSchema } from "./common";

export const stockAlertSchema = z.object({
  id: z.string(),
  productoId: z.string(),
  nombre: z.string(),
  sku: z.string(),
  severidad: z.enum(["critica", "alta", "media"]),
  mensaje: z.string(),
  clasificacionAbc: z.enum(["A", "B", "C"]),
});

export type StockAlert = z.infer<typeof stockAlertSchema>;

export const expiringLotSchema = z.object({
  id: z.string(),
  productoId: z.string(),
  nombre: z.string(),
  lote: z.string(),
  cantidad: z.number().int(),
  venceEn: isoDateSchema,
  diasRestantes: z.number().int(),
});

export type ExpiringLot = z.infer<typeof expiringLotSchema>;

export const salesPointSchema = z.object({
  fecha: isoDateSchema,
  total: z.number(),
  ordenes: z.number().int(),
});

export const dashboardSchema = z.object({
  ventasMes: z.number(),
  ventasMesAnterior: z.number(),
  crecimientoVentas: z.number(),
  ordenesAbiertas: z.number().int(),
  alertasStock: z.number().int(),
  agotados: z.number().int(),
  valorInventario: z.number(),
  ticketPromedio: z.number(),
  productosActivos: z.number().int(),
  serie: z.array(salesPointSchema),
  alertas: z.array(stockAlertSchema),
  vencimientos: z.array(expiringLotSchema),
});

export type Dashboard = z.infer<typeof dashboardSchema>;
export type SalesPoint = z.infer<typeof salesPointSchema>;

export const forecastPointSchema = z.object({
  fecha: isoDateSchema,
  cantidad: z.number(),
});

export type ForecastPoint = z.infer<typeof forecastPointSchema>;

export const forecastSchema = z.object({
  productoId: z.string(),
  nombre: z.string(),
  sku: z.string(),
  historial: z.array(forecastPointSchema),
  pronostico: z.array(forecastPointSchema),
  tendencia: z.number(),
  promedioDiario: z.number(),
  confianza: z.enum(["alta", "media", "baja"]),
});

export type Forecast = z.infer<typeof forecastSchema>;

export const reportSchema = z.object({
  desde: isoDateSchema,
  hasta: isoDateSchema,
  totalVendido: z.number(),
  ordenes: z.number().int(),
  ticketPromedio: z.number(),
  porMetodoPago: z.array(
    z.object({ metodo: z.string(), total: z.number(), ordenes: z.number().int() }),
  ),
  porDia: z.array(salesPointSchema),
  topProductos: z.array(
    z.object({
      productoId: z.string(),
      nombre: z.string(),
      sku: z.string(),
      cantidad: z.number().int(),
      total: z.number(),
    }),
  ),
  generadoEn: isoDateTimeSchema,
});

export type Report = z.infer<typeof reportSchema>;
