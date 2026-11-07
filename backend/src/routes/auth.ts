import { Hono } from "hono";
import { z } from "zod";
import { roleSchema, sessionSchema } from "../../../src/lib/contracts";
import type { AppBindings } from "../env";
import { first } from "../db/helpers";
import { USER_COLUMNS, mapUser } from "../db/rows";
import type { User } from "../../../src/lib/contracts";
import { jsonError, validationError } from "../lib/errors";
import { signToken } from "../lib/jwt";
import { jwtSecret, requireAuth } from "../middleware/auth";

export const authRoutes = new Hono<AppBindings>();

const loginSchema = z.object({ rol: roleSchema });

authRoutes.post("/login", async (c) => {
  const parsed = loginSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const row = await first<User & { activo: number }>(
    c.env.DB,
    `SELECT ${USER_COLUMNS} FROM usuarios WHERE rol = ? AND activo = 1 LIMIT 1`,
    parsed.data.rol,
  );
  if (!row) {
    return jsonError(c, 404, "no_user", "No hay un usuario activo para ese rol.");
  }

  const user = mapUser(row);
  const token = await signToken(
    { sub: user.id, nombre: user.nombre, email: user.email, rol: user.rol },
    jwtSecret(c.env.JWT_SECRET),
  );

  return c.json({
    userId: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    token,
  });
});

authRoutes.get("/session", requireAuth, (c) => {
  const user = c.get("user");
  return c.json({
    userId: user.sub,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
  });
});

authRoutes.post("/logout", requireAuth, (c) => c.body(null, 204));

export { sessionSchema };
