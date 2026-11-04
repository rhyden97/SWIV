import { apiErrorSchema } from "@/lib/contracts";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const fallback = `Error ${response.status}`;

    try {
      const raw: unknown = await response.json();
      const parsed = apiErrorSchema.safeParse(raw);
      if (parsed.success) {
        return new ApiError(
          response.status,
          parsed.data.code,
          parsed.data.error,
          parsed.data.fieldErrors,
        );
      }
    } catch {
      // respuesta sin JSON: se conserva el mensaje genérico
    }

    return new ApiError(response.status, "unexpected", fallback);
  }

  static network(): ApiError {
    return new ApiError(
      0,
      "network",
      "No se pudo conectar con la API. Revisa tu conexión e inténtalo de nuevo.",
    );
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
