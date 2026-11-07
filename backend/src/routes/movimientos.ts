import { Hono } from "hono";
import type { Movement, Role } from "../../../src/lib/contracts";
import { all } from "../db/helpers";
import type { AppBindings } from "../env";
import { requireAuth, requireRole } from "../middleware/auth";

export const movementRoutes = new Hono<AppBindings>();

const READ: Role[] = ["administrador", "almacen"];

movementRoutes.get("/", requireAuth, requireRole(READ), async (c) => {
  const rows = await all<Movement>(
    c.env.DB,
    `SELECT m.id, m.producto_id AS productoId, p.nombre AS productoNombre, m.tipo,
            m.cantidad, m.stock_resultante AS stockResultante, m.motivo, m.fecha,
            m.usuario_id AS usuarioId
     FROM movimientos_inventario m
     JOIN productos p ON p.id = m.producto_id
     ORDER BY m.fecha DESC LIMIT 60`,
  );
  return c.json(rows);
});
