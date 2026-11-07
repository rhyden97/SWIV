import { Hono } from "hono";
import { cors } from "hono/cors";
import type { AppBindings } from "./env";
import { errorHandler } from "./lib/errors";
import { authRoutes } from "./routes/auth";
import { productRoutes } from "./routes/productos";
import { customerRoutes } from "./routes/clientes";
import { supplierRoutes } from "./routes/proveedores";
import { saleRoutes } from "./routes/ventas";
import { purchaseRoutes } from "./routes/ordenes";
import { auditRoutes } from "./routes/auditoria";
import { movementRoutes } from "./routes/movimientos";
import { userRoutes } from "./routes/usuarios";
import { dashboardRoutes } from "./routes/dashboard";
import { reportRoutes } from "./routes/reportes";
import { forecastRoutes } from "./routes/pronosticos";
import { fileRoutes } from "./routes/upload";

/**
 * API de SWGVI sobre Cloudflare Workers + D1 + R2.
 * Mismo contrato que `src/mocks/handlers.ts`; la validación Zod es compartida.
 */
export const app = new Hono<AppBindings>();

app.use("*", async (c, next) => {
  const handler = cors({
    origin: c.env.CORS_ORIGIN ?? "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    maxAge: 86400,
  });
  return handler(c, next);
});

app.onError(errorHandler);

app.get("/health", (c) => c.json({ ok: true, service: "swgvi-api", env: c.env.APP_ENV }));

app.route("/api/auth", authRoutes);
app.route("/api/dashboard", dashboardRoutes);
app.route("/api/productos", productRoutes);
app.route("/api/clientes", customerRoutes);
app.route("/api/proveedores", supplierRoutes);
app.route("/api/ventas", saleRoutes);
app.route("/api/ordenes", purchaseRoutes);
app.route("/api/auditoria", auditRoutes);
app.route("/api/movimientos", movementRoutes);
app.route("/api/usuarios", userRoutes);
app.route("/api/reportes", reportRoutes);
app.route("/api/pronosticos", forecastRoutes);
app.route("/api", fileRoutes);

app.notFound((c) => c.json({ error: "Ruta no encontrada.", code: "not_found" }, 404));

export default app;
