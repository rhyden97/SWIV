import { Hono } from "hono";
import { userInputSchema } from "../../../src/lib/contracts";
import { all, first, nowIso, run } from "../db/helpers";
import { USER_COLUMNS, mapUser, type UserRow } from "../db/rows";
import type { AppBindings } from "../env";
import { jsonError, validationError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const userRoutes = new Hono<AppBindings>();

userRoutes.use("*", requireAuth, requireRole(["administrador"]));

userRoutes.get("/", async (c) => {
  const rows = await all<UserRow>(
    c.env.DB,
    `SELECT ${USER_COLUMNS} FROM usuarios ORDER BY creado_en DESC`,
  );
  return c.json(rows.map(mapUser));
});

userRoutes.post("/", async (c) => {
  const parsed = userInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const duplicated = await first(c.env.DB, "SELECT id FROM usuarios WHERE email = ?", parsed.data.email);
  if (duplicated) {
    return jsonError(c, 409, "duplicate_email", "Ese correo ya está registrado.", {
      email: "Correo duplicado",
    });
  }

  const id = `u_${crypto.randomUUID().slice(0, 8)}`;
  const input = parsed.data;
  await run(
    c.env.DB,
    `INSERT INTO usuarios (id, nombre, email, rol, activo, creado_en) VALUES (?, ?, ?, ?, ?, ?)`,
    id,
    input.nombre,
    input.email,
    input.rol,
    input.activo ? 1 : 0,
    nowIso(),
  );
  const row = await first<UserRow>(c.env.DB, `SELECT ${USER_COLUMNS} FROM usuarios WHERE id = ?`, id);
  return c.json(mapUser(row!), 201);
});

userRoutes.put("/:id", async (c) => {
  const parsed = userInputSchema.partial().safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return validationError(c, parsed.error);

  const existing = await first<UserRow>(
    c.env.DB,
    `SELECT ${USER_COLUMNS} FROM usuarios WHERE id = ?`,
    c.req.param("id"),
  );
  if (!existing) return jsonError(c, 404, "not_found", "Usuario no encontrado.");

  if (parsed.data.email) {
    const duplicated = await first(
      c.env.DB,
      "SELECT id FROM usuarios WHERE email = ? AND id <> ?",
      parsed.data.email,
      c.req.param("id"),
    );
    if (duplicated) {
      return jsonError(c, 409, "duplicate_email", "Ese correo ya está registrado.", {
        email: "Correo duplicado",
      });
    }
  }

  const merged = { ...mapUser(existing), ...parsed.data };
  await run(
    c.env.DB,
    "UPDATE usuarios SET nombre = ?, email = ?, rol = ?, activo = ? WHERE id = ?",
    merged.nombre,
    merged.email,
    merged.rol,
    merged.activo ? 1 : 0,
    merged.id,
  );
  return c.json(merged);
});

userRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");
  if (id === c.get("user").sub) {
    return jsonError(c, 409, "self_delete", "No puedes desactivar tu propio usuario.");
  }
  const result = await run(c.env.DB, "UPDATE usuarios SET activo = 0 WHERE id = ?", id);
  if (!result.meta.changes) return jsonError(c, 404, "not_found", "Usuario no encontrado.");
  return c.body(null, 204);
});
