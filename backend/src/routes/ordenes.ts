import { Hono } from "hono";
import {
  purchaseInputSchema,
  purchaseStatusSchema,
  receiveInputSchema,
  type Purchase,
  type PurchaseItem,
  type PurchaseStatus,
  type Role,
} from "../../../src/lib/contracts";
import { all, first, nextFolio, nowIso, run } from "../db/helpers";
import { PRODUCT_COLUMNS, mapProduct, type ProductRow } from "../db/rows";
import type { AppBindings } from "../env";
import { jsonError, validationError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const purchaseRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "almacen", "ventas", "visitante"];
const WRITE: Role[] = ["administrador", "almacen"];

interface OrderRow {
  id: string;
  folio: string;
  proveedorId: string;
  proveedorNombre: string;
  estado: PurchaseStatus;
  fecha: string;
  entregaEstimada: string;
  notas: string;
  total: number;
}

interface OrderItemRow extends PurchaseItem {
  ordenId: string;
}

export const ORDER_COLUMNS = `o.id, o.folio, o.proveedor_id AS proveedorId, p.nombre AS proveedorNombre,
  o.estado, o.fecha, o.entrega_estimada AS entregaEstimada, o.notas, o.total`;

const ITEM_COLUMNS = `i.producto_id AS productoId, p.nombre, p.sku, i.cantidad,
  i.costo_unitario AS costoUnitario, i.recibido`;

async function loadItems(db: D1Database, orderId: string): Promise<PurchaseItem[]> {
  return all<PurchaseItem>(
    db,
    `SELECT ${ITEM_COLUMNS}
     FROM orden_compra_items i JOIN productos p ON p.id = i.producto_id
     WHERE i.orden_id = ?`,
    orderId,
  );
}

purchaseRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const rows = await all<OrderRow>(
    c.env.DB,
    `SELECT ${ORDER_COLUMNS}
     FROM ordenes_compra o JOIN proveedores p ON p.id = o.proveedor_id
     ORDER BY o.fecha DESC LIMIT 200`,
  );

  const orders: Purchase[] = [];
  for (const row of rows) {
    orders.push({ ...row, items: await loadItems(c.env.DB, row.id) });
  }
  return c.json(orders);
});

purchaseRoutes.post("/", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = purchaseInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);
  const db = c.env.DB;

  const supplier = await first<{ id: string; nombre: string }>(
    db,
    "SELECT id, nombre FROM proveedores WHERE id = ? AND activo = 1",
    parsed.data.proveedorId,
  );
  if (!supplier) return jsonError(c, 404, "not_found", "Proveedor no encontrado.");

  const items: PurchaseItem[] = [];
  for (const line of parsed.data.items) {
    const product = await first<ProductRow>(
      db,
      `SELECT ${PRODUCT_COLUMNS} FROM productos WHERE id = ?`,
      line.productoId,
    );
    if (!product) return jsonError(c, 404, "not_found", "Producto no encontrado.");
    const mapped = mapProduct(product);
    items.push({
      productoId: mapped.id,
      nombre: mapped.nombre,
      sku: mapped.sku,
      cantidad: line.cantidad,
      costoUnitario: line.costoUnitario,
      recibido: 0,
    });
  }

  const id = `oc_${crypto.randomUUID().slice(0, 8)}`;
  const folio = await nextFolio(db, "ordenes_compra", "OC");
  const total = Number(
    items.reduce((sum, item) => sum + item.costoUnitario * item.cantidad, 0).toFixed(2),
  );

  const statements = [
    db.prepare(
      `INSERT INTO ordenes_compra (id, folio, proveedor_id, estado, fecha, entrega_estimada, notas, total)
       VALUES (?, ?, ?, 'borrador', ?, ?, ?, ?)`,
    ).bind(id, folio, supplier.id, nowIso(), parsed.data.entregaEstimada, parsed.data.notas, total),
    ...items.map((item) =>
      db.prepare(
        `INSERT INTO orden_compra_items (id, orden_id, producto_id, cantidad, costo_unitario, recibido)
         VALUES (?, ?, ?, ?, ?, 0)`,
      ).bind(
        `oci_${crypto.randomUUID().slice(0, 8)}`,
        id,
        item.productoId,
        item.cantidad,
        item.costoUnitario,
      ),
    ),
  ];
  await db.batch(statements);

  const order: Purchase = {
    id,
    folio,
    proveedorId: supplier.id,
    proveedorNombre: supplier.nombre,
    estado: "borrador",
    fecha: nowIso(),
    entregaEstimada: parsed.data.entregaEstimada,
    notas: parsed.data.notas,
    total,
    items,
  };
  return c.json(order, 201);
});

purchaseRoutes.put("/:id", requireAuth, requireRole(WRITE), async (c) => {
  const body = (await c.req.json().catch(() => null)) as { estado?: unknown } | null;
  const parsed = purchaseStatusSchema.safeParse(body?.estado);
  if (!parsed.success) {
    return jsonError(c, 422, "validation", "Estado de orden inválido.", {
      estado: "Estado inválido",
    });
  }
  if (parsed.data === "recibida") {
    return jsonError(c, 422, "validation", "La recepción se registra desde su endpoint.", {
      estado: "Usa /recibir",
    });
  }

  const db = c.env.DB;
  const order = await first<{ id: string; estado: PurchaseStatus }>(
    db,
    "SELECT id, estado FROM ordenes_compra WHERE id = ?",
    c.req.param("id"),
  );
  if (!order) return jsonError(c, 404, "not_found", "Orden no encontrada.");
  if (order.estado === "recibida") {
    return jsonError(c, 409, "invalid_state", "Una orden recibida no puede cambiar de estado.");
  }

  await run(db, "UPDATE ordenes_compra SET estado = ? WHERE id = ?", parsed.data, order.id);
  return c.json({ ...order, estado: parsed.data });
});

purchaseRoutes.post("/:id/recibir", requireAuth, requireRole(WRITE), async (c) => {
  const parsed = receiveInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const db = c.env.DB;
  const user = c.get("user");
  const order = await first<OrderRow>(
    db,
    `SELECT ${ORDER_COLUMNS}
     FROM ordenes_compra o JOIN proveedores p ON p.id = o.proveedor_id
     WHERE o.id = ?`,
    c.req.param("id"),
  );
  if (!order) return jsonError(c, 404, "not_found", "Orden no encontrada.");
  if (order.estado === "recibida") {
    return jsonError(c, 409, "invalid_state", "La orden ya fue recibida.");
  }
  if (order.estado === "cancelada") {
    return jsonError(c, 409, "invalid_state", "No se puede recibir una orden cancelada.");
  }

  const items = await loadItems(db, order.id);
  const fecha = nowIso();
  const statements: D1PreparedStatement[] = [];

  for (const line of parsed.data.items) {
    const item = items.find((entry) => entry.productoId === line.productoId);
    if (!item) continue;
    const pending = item.cantidad - item.recibido;
    const quantity = Math.min(pending, line.cantidad);
    if (quantity <= 0) continue;

    statements.push(
      db
        .prepare(
          "UPDATE orden_compra_items SET recibido = recibido + ? WHERE orden_id = ? AND producto_id = ?",
        )
        .bind(quantity, order.id, item.productoId),
      db
        .prepare(
          "UPDATE productos SET stock_actual = stock_actual + ?, costo_unitario = ?, actualizado_en = ? WHERE id = ?",
        )
        .bind(quantity, item.costoUnitario, fecha, item.productoId),
      db
        .prepare(
          `INSERT INTO movimientos_inventario
             (id, producto_id, tipo, cantidad, stock_resultante, motivo, usuario_id, fecha)
           VALUES (?, ?, 'recepcion', ?, (SELECT stock_actual FROM productos WHERE id = ?), ?, ?, ?)`,
        )
        .bind(
          `m_${crypto.randomUUID().slice(0, 8)}`,
          item.productoId,
          quantity,
          item.productoId,
          `Recepción ${order.folio}`,
          user.sub,
          fecha,
        ),
    );
  }

  if (statements.length === 0) {
    return jsonError(c, 400, "empty_receive", "No hay cantidades válidas para recibir.");
  }

  await db.batch(statements);

  const updated = await loadItems(db, order.id);
  const complete = updated.every((item) => item.recibido >= item.cantidad);
  const estado: PurchaseStatus = complete ? "recibida" : "en_transito";
  await run(db, "UPDATE ordenes_compra SET estado = ? WHERE id = ?", estado, order.id);

  return c.json({ ...order, estado, items: updated });
});

