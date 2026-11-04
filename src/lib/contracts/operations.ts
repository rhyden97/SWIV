import { z } from "zod";
import { idSchema, isoDateSchema, isoDateTimeSchema } from "./common";

export const paymentMethodSchema = z.enum([
  "efectivo",
  "tarjeta",
  "qr",
  "credito",
]);

export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  efectivo: "Efectivo",
  tarjeta: "Tarjeta",
  qr: "QR",
  credito: "Crédito",
};

export const saleItemInputSchema = z.object({
  productoId: idSchema,
  cantidad: z.number().int().min(1, "Cantidad mínima 1").max(999),
});

export const saleInputSchema = z.object({
  clienteId: idSchema,
  metodoPago: paymentMethodSchema,
  items: z
    .array(saleItemInputSchema)
    .min(1, "Agrega al menos un producto")
    .max(40),
});

export type SaleInput = z.input<typeof saleInputSchema>;

export const saleItemSchema = z.object({
  productoId: z.string(),
  nombre: z.string(),
  sku: z.string(),
  cantidad: z.number().int(),
  precioUnitario: z.number(),
  subtotal: z.number(),
});

export const saleSchema = z.object({
  id: z.string(),
  folio: z.string(),
  clienteId: z.string(),
  clienteNombre: z.string(),
  usuarioId: z.string(),
  usuarioNombre: z.string(),
  fecha: isoDateTimeSchema,
  metodoPago: paymentMethodSchema,
  total: z.number(),
  items: z.array(saleItemSchema),
});

export type Sale = z.infer<typeof saleSchema>;
export type SaleItem = z.infer<typeof saleItemSchema>;

export const purchaseStatusSchema = z.enum([
  "borrador",
  "enviada",
  "en_transito",
  "recibida",
  "cancelada",
]);

export type PurchaseStatus = z.infer<typeof purchaseStatusSchema>;

export const PURCHASE_STATUS_LABELS: Record<PurchaseStatus, string> = {
  borrador: "Borrador",
  enviada: "Enviada",
  en_transito: "En tránsito",
  recibida: "Recibida",
  cancelada: "Cancelada",
};

export const purchaseItemInputSchema = z.object({
  productoId: idSchema,
  cantidad: z.number().int().min(1).max(9999),
  costoUnitario: z.number().min(0).max(1_000_000),
});

export const purchaseInputSchema = z.object({
  proveedorId: idSchema,
  entregaEstimada: isoDateSchema,
  notas: z.string().trim().max(300).default(""),
  items: z.array(purchaseItemInputSchema).min(1, "Agrega al menos un producto"),
});

export type PurchaseInput = z.input<typeof purchaseInputSchema>;

export const purchaseItemSchema = z.object({
  productoId: z.string(),
  nombre: z.string(),
  sku: z.string(),
  cantidad: z.number().int(),
  costoUnitario: z.number(),
  recibido: z.number().int(),
});

export const purchaseSchema = z.object({
  id: z.string(),
  folio: z.string(),
  proveedorId: z.string(),
  proveedorNombre: z.string(),
  estado: purchaseStatusSchema,
  fecha: isoDateTimeSchema,
  entregaEstimada: isoDateSchema,
  notas: z.string(),
  total: z.number(),
  items: z.array(purchaseItemSchema),
});

export type Purchase = z.infer<typeof purchaseSchema>;
export type PurchaseItem = z.infer<typeof purchaseItemSchema>;

export const receiveInputSchema = z.object({
  items: z
    .array(
      z.object({
        productoId: idSchema,
        cantidad: z.number().int().min(1).max(9999),
      }),
    )
    .min(1, "Indica qué recibir"),
});

export type ReceiveInput = z.input<typeof receiveInputSchema>;

export const areaSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  descripcion: z.string(),
  responsable: z.string(),
});

export type Area = z.infer<typeof areaSchema>;

export const auditRecordInputSchema = z.object({
  areaId: idSchema,
  puntaje: z.number().int().min(0).max(100),
  observaciones: z.string().trim().max(400).default(""),
  evidenciaNombre: z.string().trim().max(120).nullable().default(null),
});

export type AuditRecordInput = z.input<typeof auditRecordInputSchema>;

export const auditRecordSchema = auditRecordInputSchema.extend({
  id: z.string(),
  areaNombre: z.string(),
  fecha: isoDateTimeSchema,
  usuarioId: z.string(),
  usuarioNombre: z.string(),
});

export type AuditRecord = z.infer<typeof auditRecordSchema>;

export const countTaskStatusSchema = z.enum([
  "pendiente",
  "en_proceso",
  "completado",
]);

export const countTaskSchema = z.object({
  id: z.string(),
  productoId: z.string(),
  productoNombre: z.string(),
  sku: z.string(),
  areaId: z.string(),
  areaNombre: z.string(),
  stockSistema: z.number().int(),
  stockContado: z.number().int().nullable(),
  estado: countTaskStatusSchema,
});

export type CountTask = z.infer<typeof countTaskSchema>;

export const countUpdateSchema = z.object({
  stockContado: z.number().int().min(0).max(1_000_000),
});
