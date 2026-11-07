import { Hono } from "hono";
import { z } from "zod";
import type { Role } from "../../../src/lib/contracts";
import type { AppBindings } from "../env";
import { jsonError } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const fileRoutes = new Hono<AppBindings>();

const WRITE: Role[] = ["administrador", "almacen", "ventas"];
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_BUCKETS = ["productos", "ordenes_compra", "recibos", "evidencias"] as const;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const uploadSchema = z.object({
  bucket: z.enum(ALLOWED_BUCKETS),
  path: z.string().max(140).optional(),
});

function safeSegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

fileRoutes.post("/upload", requireAuth, requireRole(WRITE), async (c) => {
  const form = await c.req.formData().catch(() => null);
  if (!form) return jsonError(c, 400, "invalid_form", "Se esperaba multipart/form-data.");

  const entry = form.get("file");
  if (!entry || typeof entry === "string") {
    return jsonError(c, 400, "missing_file", "No se proporcionó ningún archivo.");
  }
  const file = entry as File;
  if (file.size === 0 || file.size > MAX_SIZE) {
    return jsonError(c, 413, "file_too_large", "El archivo debe pesar entre 1 byte y 5 MB.");
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return jsonError(c, 415, "unsupported_type", "Solo se aceptan JPG, PNG, WEBP o PDF.");
  }

  const parsed = uploadSchema.safeParse({
    bucket: String(form.get("bucket") ?? ""),
    path: form.get("path") ? String(form.get("path")) : undefined,
  });
  if (!parsed.success) {
    return jsonError(c, 400, "invalid_bucket", "Bucket no válido o no autorizado.", {
      bucket: "Bucket inválido",
    });
  }

  const key =
    parsed.data.path && parsed.data.path.startsWith(`${parsed.data.bucket}/`)
      ? safeSegment(parsed.data.path)
      : `${parsed.data.bucket}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeSegment(file.name)}`;

  await c.env.BUCKET.put(key, file.stream(), {
    httpMetadata: { contentType: file.type },
    customMetadata: { uploadedBy: c.get("user").sub },
  });

  return c.json({ key, url: `/api/files/${key}` }, 201);
});

fileRoutes.get("/files/*", requireAuth, async (c) => {
  const key = decodeURIComponent(c.req.path.replace(/^\/api\/files\//, ""));
  if (!key) return jsonError(c, 404, "not_found", "Archivo no encontrado.");

  const object = await c.env.BUCKET.get(key);
  if (!object) return jsonError(c, 404, "not_found", "Archivo no encontrado.");

  return new Response(object.body, {
    headers: {
      "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "private, max-age=3600",
      "Content-Disposition": `inline; filename="${key.split("/").pop() ?? "archivo"}"`,
    },
  });
});
