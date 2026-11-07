import type { MiddlewareHandler } from "hono";
import type { Role } from "../../../src/lib/contracts";
import type { AppBindings } from "../env";
import { jsonError } from "../lib/errors";
import { verifyToken } from "../lib/jwt";

const DEV_SECRET = "swgvi-dev-secret-change-me";

export function jwtSecret(secret: string | undefined): string {
  return secret ?? DEV_SECRET;
}

export const requireAuth: MiddlewareHandler<AppBindings> = async (c, next) => {
  const header = c.req.header("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return jsonError(c, 401, "unauthenticated", "Sesión no válida.");
  }

  const payload = await verifyToken(token, jwtSecret(c.env.JWT_SECRET));
  if (!payload) {
    return jsonError(c, 401, "unauthenticated", "Sesión expirada o inválida.");
  }

  c.set("user", {
    sub: payload.sub,
    nombre: payload.nombre,
    email: payload.email,
    rol: payload.rol,
  });
  await next();
};

export function requireRole(allowed: Role[]): MiddlewareHandler<AppBindings> {
  return async (c, next) => {
    const user = c.get("user");
    if (!user || !allowed.includes(user.rol)) {
      return jsonError(c, 403, "forbidden", "Tu rol no tiene permiso para esta acción.");
    }
    await next();
  };
}
