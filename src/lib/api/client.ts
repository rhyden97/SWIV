import type { z } from "zod";
import type { Role } from "@/lib/contracts";
import { logger } from "@/lib/logger";
import { IS_DEMO } from "@/lib/env";
import { ApiError } from "./error";

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

let currentRole: Role | null = null;
let currentToken: string | null = null;

export function setApiRole(role: Role | null): void {
  currentRole = role;
}

export function getApiRole(): Role | null {
  return currentRole;
}

export function setApiToken(token: string | null): void {
  currentToken = token;
}

interface RequestOptions<T> {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  schema?: z.ZodType<T>;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  const { method = "GET", body, schema, signal } = options;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (currentRole && IS_DEMO) headers["x-demo-role"] = currentRole;
  if (currentToken) headers.Authorization = `Bearer ${currentToken}`;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    logger.error("Fallo de red", error);
    throw ApiError.network();
  }

  if (!response.ok) {
    throw await ApiError.fromResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload: unknown = await response.json();

  if (!schema) return payload as T;

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    logger.error("Respuesta fuera de contrato", parsed.error);
    throw new ApiError(
      502,
      "contract",
      "La API devolvió datos con un formato inesperado.",
    );
  }

  return parsed.data;
}

export const api = {
  get: <T>(path: string, schema?: z.ZodType<T>, signal?: AbortSignal) =>
    request<T>(path, { schema, signal }),
  post: <T>(path: string, body: unknown, schema?: z.ZodType<T>) =>
    request<T>(path, { method: "POST", body, schema }),
  put: <T>(path: string, body: unknown, schema?: z.ZodType<T>) =>
    request<T>(path, { method: "PUT", body, schema }),
  delete: <T>(path: string, schema?: z.ZodType<T>) =>
    request<T>(path, { method: "DELETE", schema }),
};

export function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}
