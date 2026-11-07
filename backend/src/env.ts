import type { Role } from "../../src/lib/contracts";

export interface Env {
  DB: D1Database;
  BUCKET: R2Bucket;
  APP_ENV: string;
  JWT_SECRET?: string;
  CORS_ORIGIN?: string;
}

export interface SessionUser {
  sub: string;
  nombre: string;
  email: string;
  rol: Role;
}

export type AppBindings = {
  Bindings: Env;
  Variables: {
    user: SessionUser;
  };
};
