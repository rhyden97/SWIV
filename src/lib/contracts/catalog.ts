import { z } from "zod";
import { emailSchema, idSchema, isoDateTimeSchema, phoneSchema, roleSchema } from "./common";

export const categoriaSchema = z.enum([
  "herramientas",
  "electricidad",
  "plomeria",
  "pintura",
  "fijaciones",
  "construccion",
  "jardin",
]);

export type Categoria = z.infer<typeof categoriaSchema>;

export const CATEGORIA_LABELS: Record<Categoria, string> = {
  herramientas: "Herramientas",
  electricidad: "Electricidad",
  plomeria: "Plomería",
  pintura: "Pintura",
  fijaciones: "Fijaciones",
  construccion: "Construcción",
  jardin: "Jardín",
};

export const unidadSchema = z.enum([
  "unidad",
  "litro",
  "kg",
  "metro",
  "rollo",
  "bolsa",
  "caja",
  "par",
  "juego",
]);
export type Unidad = z.infer<typeof unidadSchema>;

export const abcSchema = z.enum(["A", "B", "C"]);
export type ClasificacionAbc = z.infer<typeof abcSchema>;

const skuSchema = z
  .string()
  .trim()
  .min(3, "SKU demasiado corto")
  .max(24)
  .regex(/^[A-Z0-9-]+$/, "SKU solo admite mayúsculas, números y guiones");

export const productInputSchema = z.object({
  nombre: z.string().trim().min(2, "Nombre requerido").max(120),
  descripcion: z.string().trim().max(400).default(""),
  sku: skuSchema,
  categoria: categoriaSchema,
  stockActual: z.number().int().min(0).max(1_000_000),
  stockMinimo: z.number().int().min(0).max(1_000_000),
  precioVenta: z.number().min(0).max(1_000_000),
  costoUnitario: z.number().min(0).max(1_000_000),
  proveedorId: idSchema.nullable(),
  clasificacionAbc: abcSchema.default("C"),
  puntoReorden: z.number().int().min(0),
  eoq: z.number().int().min(0),
  ubicacion: z.string().trim().max(40).default(""),
  unidadMedida: unidadSchema.default("unidad"),
  activo: z.boolean().default(true),
});

export type ProductInput = z.input<typeof productInputSchema>;

export const productSchema = productInputSchema.extend({
  id: z.string(),
  actualizadoEn: isoDateTimeSchema,
});

export type Product = z.infer<typeof productSchema>;

export const productUpdateSchema = productInputSchema
  .partial()
  .extend({ id: idSchema });

export type ProductUpdate = z.infer<typeof productUpdateSchema>;

export const customerInputSchema = z.object({
  nombre: z.string().trim().min(2, "Nombre requerido").max(120),
  telefono: phoneSchema.default(""),
  email: emailSchema.or(z.literal("")).default(""),
  direccion: z.string().trim().max(200).default(""),
  activo: z.boolean().default(true),
});

export const customerSchema = customerInputSchema.extend({
  id: z.string(),
  creadoEn: isoDateTimeSchema,
});

export type Customer = z.infer<typeof customerSchema>;
export type CustomerInput = z.input<typeof customerInputSchema>;

export const supplierInputSchema = z.object({
  nombre: z.string().trim().min(2, "Nombre requerido").max(120),
  contacto: z.string().trim().max(80).default(""),
  telefono: phoneSchema.default(""),
  email: emailSchema.or(z.literal("")).default(""),
  direccion: z.string().trim().max(200).default(""),
  leadTimeDias: z.number().int().min(1).max(90).default(7),
  activo: z.boolean().default(true),
});

export const supplierSchema = supplierInputSchema.extend({ id: z.string() });

export type Supplier = z.infer<typeof supplierSchema>;
export type SupplierInput = z.input<typeof supplierInputSchema>;

export const userInputSchema = z.object({
  nombre: z.string().trim().min(2, "Nombre requerido").max(120),
  email: emailSchema,
  rol: roleSchema,
  activo: z.boolean().default(true),
});

export const userSchema = userInputSchema.extend({
  id: z.string(),
  creadoEn: isoDateTimeSchema,
});

export type User = z.infer<typeof userSchema>;
export type UserInput = z.input<typeof userInputSchema>;

export const movementTypeSchema = z.enum([
  "entrada",
  "salida",
  "ajuste",
  "recepcion",
]);

export type MovementType = z.infer<typeof movementTypeSchema>;

export const movementSchema = z.object({
  id: z.string(),
  productoId: z.string(),
  productoNombre: z.string(),
  tipo: movementTypeSchema,
  cantidad: z.number().int(),
  stockResultante: z.number().int(),
  motivo: z.string(),
  fecha: isoDateTimeSchema,
  usuarioId: z.string(),
});

export type Movement = z.infer<typeof movementSchema>;
