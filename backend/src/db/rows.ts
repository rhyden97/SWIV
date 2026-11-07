import type { Customer, Product, Supplier, User } from "../../../src/lib/contracts";

export const PRODUCT_COLUMNS = `id, nombre, descripcion, sku, categoria,
  stock_actual AS stockActual, stock_minimo AS stockMinimo,
  precio_venta AS precioVenta, costo_unitario AS costoUnitario,
  proveedor_id AS proveedorId, clasificacion_abc AS clasificacionAbc,
  punto_reorden AS puntoReorden, eoq, ubicacion,
  unidad_medida AS unidadMedida, activo, actualizado_en AS actualizadoEn`;

export const CUSTOMER_COLUMNS = `id, nombre, telefono, email, direccion, activo, creado_en AS creadoEn`;
export const SUPPLIER_COLUMNS = `id, nombre, contacto, telefono, email, direccion,
  lead_time_dias AS leadTimeDias, activo`;
export const USER_COLUMNS = `id, nombre, email, rol, activo, creado_en AS creadoEn`;

export type ProductRow = Omit<Product, "activo"> & { activo: number };
export type CustomerRow = Omit<Customer, "activo"> & { activo: number };
export type SupplierRow = Omit<Supplier, "activo"> & { activo: number };
export type UserRow = Omit<User, "activo"> & { activo: number };

export function mapProduct(row: ProductRow): Product {
  return { ...row, activo: row.activo === 1 };
}

export function mapCustomer(row: CustomerRow): Customer {
  return { ...row, activo: row.activo === 1 };
}

export function mapSupplier(row: SupplierRow): Supplier {
  return { ...row, activo: row.activo === 1 };
}

export function mapUser(row: UserRow): User {
  return { ...row, activo: row.activo === 1 };
}

export function like(value: string): string {
  return `%${value.replace(/[%_]/g, "")}%`;
}
