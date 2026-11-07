import type { Context } from "hono";
import { ZodError } from "zod";
import type { AppBindings } from "../env";

export function validationError(c: Context<AppBindings>, error: ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return c.json(
    { error: "Revisa los campos marcados.", code: "validation", fieldErrors },
    422,
  );
}

export function jsonError(
  c: Context<AppBindings>,
  status: 400 | 401 | 403 | 404 | 409 | 413 | 415 | 422 | 500,
  code: string,
  message: string,
  fieldErrors?: Record<string, string>,
) {
  return c.json({ error: message, code, fieldErrors }, status);
}

/**
 * Formato único de error del contrato: { error, code, fieldErrors? }.
 * Nunca se expone el stack ni el mensaje interno del runtime.
 */
export function errorHandler(error: Error, c: Context<AppBindings>) {
  if (error instanceof ZodError) return validationError(c, error);
  console.error(error);
  return jsonError(c, 500, "internal", "Error interno del servidor.");
}
