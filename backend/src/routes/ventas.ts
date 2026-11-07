import { Hono } from "hono";
import {
  saleInputSchema,
  type Role,
  type Sale,
  type SaleItem,
} from "../../../src/lib/contracts";
import { all, first, nextFolio, nowIso, run } from "../db/helpers";
import { PRODUCT_COLUMNS, like, mapProduct, type ProductRow } from "../db/rows";
import type { AppBindings } from "../env";
import { jsonError, validationError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const saleRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "almacen", "ventas", "visitante"];
const WRITE: Role[] = ["administrador", "ventas"];

interface SaleRow {
  id: string;
  folio: string;
  clienteId: string;
  clienteNombre: string;
  usuarioId: string;
  usuarioNombre: string;
  fecha: string;
  metodoPago: Sale["metodoPago"];
  total: number;
}

interface ItemRow {
  productoId: string;
  nombre: string;
  sku: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

saleRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const q = c.req.query("q")?.trim() ?? "";
  const metodo = c.req.query("metodo") ?? "";
  const params: unknown[] = [];
  const where = ["1 = 1"];

  if (metodo) {
    where.push("v.metodo_pago = ?");
    params.push(metodo);
  }
  if (q) {
    where.push("(v.folio LIKE ? OR c.nombre LIKE ? OR u.nombre LIKE ?)");
    params.push(like(q), like(q), like(q));
  }

  const rows = await all<SaleRow>(
    c.env.DB,
    `SELECT v.id, v.folio, v.cliente_id AS clienteId, c.nombre AS clienteNombre,
            v.usuario_id AS usuarioId, u.nombre AS usuarioNombre, v.fecha,
            v.metodo_pago AS metodoPago, v.total
     FROM ventas v
     JOIN clientes c ON c.id = v.cliente_id
     JOIN usuarios u ON u.id = v.usuario_id
     WHERE ${where.join(" AND ")}
     ORDER BY v.fecha DESC
     LIMIT 120`,
    ...params,
  );

  const sales: Sale[] = [];
  for (const row of rows) {
    const items = await all<ItemRow>(
      c.env.DB,
      `SELECT producto_id AS productoId, nombre, sku, cantidad,
              precio_unitario AS precioUnitario, subtotal
       FROM venta_items WHERE venta_id = ?`,
      row.id,
    );
    sales.push({ ...row, items: items as SaleItem[] });
  }

  return c.json(sales);
});

saleRoutes.post("/", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = saleInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);
  const db = c.env.DB;
  const user = c.get("user");

  const customer = await first<{ id: string; nombre: string }>(
    db,
    "SELECT id, nombre FROM clientes WHERE id = ? AND activo = 1",
    parsed.data.clienteId,
  );
  if (!customer) return jsonError(c, 404, "not_found", "Cliente no encontrado.");

  const ids = [...new Set(parsed.data.items.map((item) => item.productoId))];
  const placeholders = ids.map(() => "?").join(", ");
  const rows = await all<ProductRow>(
    db,
    `SELECT ${PRODUCT_COLUMNS} FROM productos WHERE id IN (${placeholders})`,
    ...ids,
  );
  const products = new Map(rows.map((row) => [row.id, mapProduct(row)]));

  const items: SaleItem[] = [];
  for (const line of parsed.data.items) {
    const product = products.get(line.productoId);
    if (!product || !product.activo) {
      return jsonError(c, 404, "not_found", "Uno de los productos ya no está disponible.");
    }
    if (product.stockActual < line.cantidad) {
      return jsonError(
        c,
        409,
        "insufficient_stock",
        `Stock insuficiente de ${product.nombre} (disponible: ${product.stockActual}).`,
        { items: `Stock insuficiente: ${product.sku}` },
      );
    }
    items.push({
      productoId: product.id,
      nombre: product.nombre,
      sku: product.sku,
      cantidad: line.cantidad,
      precioUnitario: product.precioVenta,
      subtotal: Number((product.precioVenta * line.cantidad).toFixed(2)),
    });
  }

  const saleId = `v_${crypto.randomUUID().slice(0, 8)}`;
  const folio = await nextFolio(db, "ventas", "V");
  const total = Number(items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));
  const fecha = nowIso();

  const statements = [
    db.prepare(
      `INSERT INTO ventas (id, folio, cliente_id, usuario_id, fecha, metodo_pago, total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).bind(saleId, folio, customer.id, user.sub, fecha, parsed.data.metodoPago, total),
    ...items.map((item) =>
      db.prepare(
        `INSERT INTO venta_items (id, venta_id, producto_id, nombre, sku, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        `vi_${crypto.randomUUID().slice(0, 8)}`,
        saleId,
        item.productoId,
        item.nombre,
        item.sku,
        item.cantidad,
        item.precioUnitario,
        item.subtotal,
      ),
    ),
    ...items.map((item) =>
      db.prepare(
        "UPDATE productos SET stock_actual = stock_actual - ?, actualizado_en = ? WHERE id = ?",
      ).bind(item.cantidad, fecha, item.productoId),
    ),
    ...items.map((item) =>
      db.prepare(
        `INSERT INTO movimientos_inventario
           (id, producto_id, tipo, cantidad, stock_resultante, motivo, usuario_id, fecha)
         VALUES (?, ?, 'salida', ?, (SELECT stock_actual FROM productos WHERE id = ?), ?, ?, ?)`,
      ).bind(
        `m_${crypto.randomUUID().slice(0, 8)}`,
        item.productoId,
        -item.cantidad,
        item.productoId,
        `Venta ${folio}`,
        user.sub,
        fecha,
      ),
    ),
  ];

  await db.batch(statements);

  const sale: Sale = {
    id: saleId,
    folio,
    clienteId: customer.id,
    clienteNombre: customer.nombre,
    usuarioId: user.sub,
    usuarioNombre: user.nombre,
    fecha,
    metodoPago: parsed.data.metodoPago,
    total,
    items,
  };

  return c.json(sale, 201);
});

saleRoutes.get("/:id", requireAuth, requireRole(READ), async (c) => {
  const row = await first<SaleRow>(
    c.env.DB,
    `SELECT v.id, v.folio, v.cliente_id AS clienteId, c.nombre AS clienteNombre,
            v.usuario_id AS usuarioId, u.nombre AS usuarioNombre, v.fecha,
            v.metodo_pago AS metodoPago, v.total
     FROM ventas v
     JOIN clientes c ON c.id = v.cliente_id
     JOIN usuarios u ON u.id = v.usuario_id
     WHERE v.id = ?`,
    c.req.param("id"),
  );
  if (!row) return jsonError(c, 404, "not_found", "Venta no encontrada.");

  const items = await all<ItemRow>(
    c.env.DB,
    `SELECT producto_id AS productoId, nombre, sku, cantidad,
            precio_unitario AS precioUnitario, subtotal
     FROM venta_items WHERE venta_id = ?`,
    row.id,
  );
  return c.json({ ...row, items });
});

export { run };
