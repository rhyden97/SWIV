import { z } from "zod";

export const roleSchema = z.enum([
  "administrador",
  "almacen",
  "ventas",
  "visitante",
]);

export type Role = z.infer<typeof roleSchema>;

export const ROLE_LABELS: Record<Role, string> = {
  administrador: "Administración",
  almacen: "Almacén",
  ventas: "Ventas",
  visitante: "Visitante",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  administrador: "Acceso completo: catálogo, compras, reportes y usuarios.",
  almacen: "Inventario, recepción de compras, conteos y auditoría 5S.",
  ventas: "Punto de venta, clientes y consulta de catálogo.",
  visitante: "Solo lectura de indicadores, inventario y reportes.",
};

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida (YYYY-MM-DD)");

export const isoDateTimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, "Fecha y hora inválidas");

export const emailSchema = z
  .string()
  .trim()
  .min(5, "Correo demasiado corto")
  .max(120)
  .email("Correo inválido");

export const phoneSchema = z
  .string()
  .trim()
  .max(24)
  .regex(/^[0-9+\-() ]*$/, "Teléfono inválido");

export const idSchema = z.string().min(3, "Identificador inválido");

export const apiErrorSchema = z.object({
  error: z.string(),
  code: z.string(),
  fieldErrors: z.record(z.string(), z.string()).optional(),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;

export const sessionSchema = z.object({
  userId: z.string(),
  nombre: z.string(),
  email: z.email(),
  rol: roleSchema,
  token: z.string().optional(),
});
export type Session = z.infer<typeof sessionSchema>;
