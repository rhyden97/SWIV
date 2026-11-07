import { Hono } from "hono";
import {
  productInputSchema,
  productUpdateSchema,
  roleSchema,
  type Role,
} from "../../../src/lib/contracts";
import { all, first, nowIso, run } from "../db/helpers";
import { PRODUCT_COLUMNS, like, mapProduct, type ProductRow } from "../db/rows";
import type { AppBindings } from "../env";
import { jsonError, validationError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const productRoutes = new Hono<AppBindings>();

const DATA_ROLES: Role[] = ["administrador", "almacen", "ventas", "visitante"];
const STOCK_ROLES: Role[] = ["administrador", "almacen"];

productRoutes.get("/", requireAuth, requireRole(DATA_ROLES), async (c) => {
  const q = c.req.query("q")?.trim() ?? "";
  const categoria = c.req.query("categoria") ?? "";
  const bajoStock = c.req.query("bajoStock") === "true";

  const where = ["activo = 1"];
  const params: unknown[] = [];

  if (categoria) {
    where.push("categoria = ?");
    params.push(categoria);
  }
  if (bajoStock) where.push("stock_actual <= punto_reorden");
  if (q) {
    where.push("(nombre LIKE ? OR sku LIKE ? OR ubicacion LIKE ?)");
    params.push(like(q), like(q), like(q));
  }

  const rows = await all<ProductRow>(
    c.env.DB,
    `SELECT ${PRODUCT_COLUMNS} FROM productos WHERE ${where.join(" AND ")} ORDER BY nombre LIMIT 300`,
    ...params,
  );
  return c.json(rows.map(mapProduct));
});

productRoutes.get("/:id", requireAuth, requireRole(DATA_ROLES), async (c) => {
  const row = await first<ProductRow>(
    c.env.DB,
    `SELECT ${PRODUCT_COLUMNS} FROM productos WHERE id = ?`,
    c.req.param("id"),
  );
  if (!row) return jsonError(c, 404, "not_found", "Producto no encontrado.");
  return c.json(mapProduct(row));
});

productRoutes.post("/", requireAuth, requireRole(STOCK_ROLES), async (c) => {
  const parsed = productInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const duplicated = await first(
    c.env.DB,
    "SELECT id FROM productos WHERE sku = ?",
    parsed.data.sku,
  );
  if (duplicated) {
    return jsonError(c, 409, "duplicate_sku", "Ese SKU ya existe.", {
      sku: "SKU duplicado",
    });
  }

  const id = `p_${crypto.randomUUID().slice(0, 8)}`;
  const input = parsed.data;

  await run(
    c.env.DB,
    `INSERT INTO productos (id, nombre, descripcion, sku, categoria, stock_actual, stock_minimo,
       precio_venta, costo_unitario, proveedor_id, clasificacion_abc, punto_reorden, eoq,
       ubicacion, unidad_medida, activo, actualizado_en)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.nombre,
    input.descripcion,
    input.sku,
    input.categoria,
    input.stockActual,
    input.stockMinimo,
    input.precioVenta,
    input.costoUnitario,
    input.proveedorId,
    input.clasificacionAbc,
    input.puntoReorden,
    input.eoq,
    input.ubicacion,
    input.unidadMedida,
    input.activo ? 1 : 0,
    nowIso(),
  );

  const row = await first<ProductRow>(
    c.env.DB,
    `SELECT ${PRODUCT_COLUMNS} FROM productos WHERE id = ?`,
    id,
  );
  return c.json(mapProduct(row!), 201);
});

productRoutes.put("/:id", requireAuth, requireRole(STOCK_ROLES), async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = productUpdateSchema.safeParse({ ...body, id: c.req.param("id") });
  if (!parsed.success) return validationError(c, parsed.error);

  const existing = await first<ProductRow>(
    c.env.DB,
    `SELECT ${PRODUCT_COLUMNS} FROM productos WHERE id = ?`,
    parsed.data.id,
  );
  if (!existing) return jsonError(c, 404, "not_found", "Producto no encontrado.");

  if (parsed.data.sku) {
    const duplicated = await first(
      c.env.DB,
      "SELECT id FROM productos WHERE sku = ? AND id <> ?",
      parsed.data.sku,
      parsed.data.id,
    );
    if (duplicated) {
      return jsonError(c, 409, "duplicate_sku", "Ese SKU ya existe.", {
        sku: "SKU duplicado",
      });
    }
  }

  const merged = { ...mapProduct(existing), ...parsed.data };
  await run(
    c.env.DB,
    `UPDATE productos SET nombre = ?, descripcion = ?, sku = ?, categoria = ?,
       stock_actual = ?, stock_minimo = ?, precio_venta = ?, costo_unitario = ?,
       proveedor_id = ?, clasificacion_abc = ?, punto_reorden = ?, eoq = ?,
       ubicacion = ?, unidad_medida = ?, activo = ?, actualizado_en = ?
     WHERE id = ?`,
    merged.nombre,
    merged.descripcion,
    merged.sku,
    merged.categoria,
    merged.stockActual,
    merged.stockMinimo,
    merged.precioVenta,
    merged.costoUnitario,
    merged.proveedorId,
    merged.clasificacionAbc,
    merged.puntoReorden,
    merged.eoq,
    merged.ubicacion,
    merged.unidadMedida,
    merged.activo ? 1 : 0,
    nowIso(),
    merged.id,
  );

  return c.json(merged);
});

productRoutes.delete("/:id", requireAuth, requireRole(STOCK_ROLES), async (c) => {
  const result = await run(
    c.env.DB,
    "UPDATE productos SET activo = 0, actualizado_en = ? WHERE id = ?",
    nowIso(),
    c.req.param("id"),
  );
  if (!result.meta.changes) {
    return jsonError(c, 404, "not_found", "Producto no encontrado.");
  }
  return c.body(null, 204);
});

export { roleSchema };
