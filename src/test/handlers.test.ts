// @vitest-environment node
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { setupServer } from "msw/node";
import { handlers } from "@/mocks/handlers";
import { getDb, resetDb } from "@/mocks/db";
import { resetDemoControls, setDemoControls } from "@/lib/demo-controls";
import { ApiError } from "@/lib/api/error";

const server = setupServer(...handlers);
const BASE = "http://localhost";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  resetDb();
  resetDemoControls();
  setDemoControls({ latencyMs: 0 });
});

async function call(
  path: string,
  options: { role?: string; method?: string; body?: unknown } = {},
) {
  const headers: Record<string, string> = {};
  if (options.role) headers["x-demo-role"] = options.role;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  return fetch(`${BASE}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

describe("auth y RBAC del mock API", () => {
  it("rechaza peticiones sin rol con 401", async () => {
    const response = await call("/api/productos");
    expect(response.status).toBe(401);
  });

  it("permite lectura al rol visitante", async () => {
    const response = await call("/api/productos", { role: "visitante" });
    expect(response.status).toBe(200);
    expect((await response.json()).length).toBeGreaterThan(0);
  });

  it("prohíbe crear productos al rol ventas", async () => {
    const response = await call("/api/productos", {
      role: "ventas",
      method: "POST",
      body: { nombre: "Prueba", sku: "TEST-01" },
    });
    expect(response.status).toBe(403);
  });

  it("prohíbe ver usuarios a cualquier rol que no sea administrador", async () => {
    const response = await call("/api/usuarios", { role: "almacen" });
    expect(response.status).toBe(403);
  });

  it("devuelve la sesión del rol solicitado en el login", async () => {
    const response = await call("/api/auth/login", {
      method: "POST",
      body: { rol: "almacen" },
    });
    expect(response.status).toBe(200);
    const session = await response.json();
    expect(session.rol).toBe("almacen");
    expect(session.nombre).toBeTruthy();
  });
});

describe("validación con Zod", () => {
  it("rechaza un producto con SKU inválido y señala el campo", async () => {
    const response = await call("/api/productos", {
      role: "almacen",
      method: "POST",
      body: {
        nombre: "Producto",
        sku: "sku en minúsculas",
        categoria: "herramientas",
        stockActual: 1,
        stockMinimo: 1,
        precioVenta: 10,
        costoUnitario: 5,
        proveedorId: null,
        clasificacionAbc: "C",
        puntoReorden: 2,
        eoq: 4,
        ubicacion: "A-01",
        unidadMedida: "unidad",
        activo: true,
      },
    });

    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.fieldErrors.sku).toBeTruthy();
  });

  it("rechaza una venta sin líneas", async () => {
    const response = await call("/api/ventas", {
      role: "ventas",
      method: "POST",
      body: { clienteId: "c_001", metodoPago: "efectivo", items: [] },
    });
    expect(response.status).toBe(422);
  });

  it("impide SKU duplicado con 409", async () => {
    const existing = getDb().products[0]!;
    const response = await call("/api/productos", {
      role: "administrador",
      method: "POST",
      body: {
        nombre: "Duplicado",
        descripcion: "",
        sku: existing.sku,
        categoria: "herramientas",
        stockActual: 1,
        stockMinimo: 1,
        precioVenta: 10,
        costoUnitario: 5,
        proveedorId: null,
        clasificacionAbc: "C",
        puntoReorden: 2,
        eoq: 4,
        ubicacion: "A-01",
        unidadMedida: "unidad",
        activo: true,
      },
    });
    expect(response.status).toBe(409);
  });
});

describe("ventas e inventario", () => {
  it("descuenta stock y registra folio al vender", async () => {
    const product = getDb().products.find((item) => item.stockActual > 2)!;
    const initialStock = product.stockActual;

    const response = await call("/api/ventas", {
      role: "ventas",
      method: "POST",
      body: {
        clienteId: getDb().customers[0]!.id,
        metodoPago: "efectivo",
        items: [{ productoId: product.id, cantidad: 2 }],
      },
    });

    expect(response.status).toBe(201);
    const sale = await response.json();
    expect(sale.folio).toMatch(/^V-\d{4}$/);
    expect(sale.total).toBeCloseTo(product.precioVenta * 2);
    expect(getDb().products.find((item) => item.id === product.id)?.stockActual).toBe(
      initialStock - 2,
    );
    expect(getDb().movements[0]?.motivo).toContain(sale.folio);
  });

  it("bloquea la venta cuando no hay stock suficiente", async () => {
    const product = getDb().products.find((item) => item.stockActual === 0)!;
    const response = await call("/api/ventas", {
      role: "ventas",
      method: "POST",
      body: {
        clienteId: getDb().customers[0]!.id,
        metodoPago: "efectivo",
        items: [{ productoId: product.id, cantidad: 1 }],
      },
    });

    expect(response.status).toBe(409);
    const body = await response.json();
    expect(body.code).toBe("insufficient_stock");
  });

  it("recibe una orden y actualiza el stock", async () => {
    const order = getDb().purchases.find((item) => item.estado !== "recibida" && item.estado !== "cancelada")!;
    const line = order.items[0]!;
    const product = getDb().products.find((item) => item.id === line.productoId)!;
    const initialStock = product.stockActual;

    const response = await call(`/api/ordenes/${order.id}/recibir`, {
      role: "almacen",
      method: "POST",
      body: { items: [{ productoId: line.productoId, cantidad: line.cantidad }] },
    });

    expect(response.status).toBe(200);
    expect(getDb().products.find((item) => item.id === product.id)?.stockActual).toBe(
      initialStock + line.cantidad,
    );
  });
});

describe("estados forzados y reportes", () => {
  it("devuelve 503 cuando se fuerza un error de API", async () => {
    setDemoControls({ forceError: true });
    const response = await call("/api/productos", { role: "administrador" });
    expect(response.status).toBe(503);
  });

  it("devuelve listas vacías cuando se fuerza el estado vacío", async () => {
    setDemoControls({ forceEmpty: true });
    const response = await call("/api/ventas", { role: "administrador" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it("calcula el reporte a partir de las ventas del periodo", async () => {
    const response = await call("/api/reportes", { role: "administrador" });
    expect(response.status).toBe(200);
    const report = await response.json();
    expect(report.ordenes).toBeGreaterThan(0);
    expect(report.totalVendido).toBeGreaterThan(0);
    expect(report.topProductos.length).toBeGreaterThan(0);
  });

  it("genera pronóstico de 14 días con confianza válida", async () => {
    const response = await call("/api/pronosticos", { role: "administrador" });
    expect(response.status).toBe(200);
    const forecasts = await response.json();
    expect(forecasts.length).toBeGreaterThan(0);
    expect(forecasts[0].pronostico).toHaveLength(14);
    expect(["alta", "media", "baja"]).toContain(forecasts[0].confianza);
  });

  it("restablece los datos con el endpoint de demo", async () => {
    const product = getDb().products[0]!;
    product.stockActual = 999;
    const response = await call("/api/demo/reset", { method: "POST", body: {} });
    expect(response.status).toBe(200);
    expect(getDb().products[0]!.stockActual).not.toBe(999);
  });
});

describe("ApiError", () => {
  it("extrae mensaje y código del cuerpo de error", async () => {
    const response = await call("/api/usuarios", { role: "ventas" });
    const error = await ApiError.fromResponse(response);
    expect(error.status).toBe(403);
    expect(error.code).toBe("forbidden");
    expect(error.message).toContain("permiso");
  });
});
