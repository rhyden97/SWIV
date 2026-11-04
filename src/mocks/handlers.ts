import { http, HttpResponse, delay } from "msw";
import type { z } from "zod";
import {
  auditRecordInputSchema,
  countUpdateSchema,
  customerInputSchema,
  productInputSchema,
  productUpdateSchema,
  purchaseInputSchema,
  receiveInputSchema,
  roleSchema,
  saleInputSchema,
  supplierInputSchema,
  userInputSchema,
  type AuditRecord,
  type Customer,
  type Product,
  type Purchase,
  type Role,
  type Sale,
  type Supplier,
  type User,
} from "@/lib/contracts";
import { getDemoControls } from "@/lib/demo-controls";
import {
  buildDashboard,
  buildForecast,
  buildForecasts,
  buildReport,
  getDb,
  nextFolio,
  nextId,
  resetDb,
  upsertProductStock,
} from "./db";

const DATA_ROLES: Role[] = ["administrador", "almacen", "ventas", "visitante"];
const STOCK_ROLES: Role[] = ["administrador", "almacen"];
const SALES_ROLES: Role[] = ["administrador", "ventas"];
const ANALYTICS_ROLES: Role[] = ["administrador", "visitante"];

const ACCESS: Record<string, Role[]> = {
  productos: DATA_ROLES,
  clientes: DATA_ROLES,
  proveedores: DATA_ROLES,
  ventas: DATA_ROLES,
  ordenes: DATA_ROLES,
  auditoria: DATA_ROLES,
  movimientos: STOCK_ROLES,
  usuarios: ["administrador"],
};

function currentRole(request: Request): Role | null {
  const header = request.headers.get("x-demo-role");
  const parsed = roleSchema.safeParse(header);
  return parsed.success ? parsed.data : null;
}

function fail(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string>,
) {
  return HttpResponse.json({ error: message, code, fieldErrors }, { status });
}

function guard(request: Request, allowed: Role[]) {
  const role = currentRole(request);
  if (!role) {
    return { role: null, response: fail(401, "unauthenticated", "Sesión no válida.") };
  }
  if (!allowed.includes(role)) {
    return {
      role,
      response: fail(403, "forbidden", "Tu rol no tiene permiso para esta acción."),
    };
  }
  return { role, response: null };
}

function validationError(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fail(422, "validation", "Revisa los campos marcados.", fieldErrors);
}

async function simulate() {
  const controls = getDemoControls();
  if (controls.latencyMs > 0) await delay(controls.latencyMs);
  return controls;
}

function currentUser(request: Request): User {
  const role = currentRole(request);
  const db = getDb();
  const match = db.users.find((user) => user.rol === role && user.activo);
  return match ?? db.users[0]!;
}

function text(value: string | null): string {
  return value?.trim().toLowerCase() ?? "";
}

function matches(haystack: string[], needle: string): boolean {
  if (!needle) return true;
  return haystack.some((value) => value.toLowerCase().includes(needle));
}

export const handlers = [
  // ---------------------------------------------------------------- auth
  http.post("*/api/auth/login", async ({ request }) => {
    await simulate();
    const body = (await request.json()) as { rol?: string };
    const role = roleSchema.safeParse(body.rol);
    if (!role.success) {
      return validationError(role.error);
    }
    const user = getDb().users.find((item) => item.rol === role.data && item.activo);
    if (!user) {
      return fail(404, "no_user", "No hay un usuario activo para ese rol.");
    }
    return HttpResponse.json({
      userId: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
    });
  }),

  http.post("*/api/auth/logout", async () => {
    await simulate();
    return new HttpResponse(null, { status: 204 });
  }),

  // ---------------------------------------------------------------- demo
  http.post("*/api/demo/reset", async () => {
    await delay(180);
    resetDb();
    return HttpResponse.json({ ok: true });
  }),

  // ------------------------------------------------------------ dashboard
  http.get("*/api/dashboard", async ({ request }) => {
    const { response } = guard(request, DATA_ROLES);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) {
      return fail(503, "simulated", "Fallo simulado del servicio de indicadores.");
    }
    const url = new URL(request.url);
    const days = Number(url.searchParams.get("days") ?? 30);
    return HttpResponse.json(buildDashboard(Number.isFinite(days) ? days : 30));
  }),

  // ------------------------------------------------------------- productos
  http.get("*/api/productos", async ({ request }) => {
    const { response } = guard(request, ACCESS.productos);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) {
      return fail(503, "simulated", "Fallo simulado al cargar el catálogo.");
    }
    if (controls.forceEmpty) return HttpResponse.json([]);

    const url = new URL(request.url);
    const q = text(url.searchParams.get("q"));
    const categoria = url.searchParams.get("categoria") ?? "";
    const soloBajoStock = url.searchParams.get("bajoStock") === "true";

    const items = getDb().products.filter((product) => {
      if (!product.activo) return false;
      if (categoria && product.categoria !== categoria) return false;
      if (soloBajoStock && product.stockActual > product.puntoReorden) return false;
      return matches([product.nombre, product.sku, product.ubicacion], q);
    });

    return HttpResponse.json(items);
  }),

  http.post("*/api/productos", async ({ request }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = productInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    if (db.products.some((product) => product.sku === parsed.data.sku)) {
      return fail(409, "duplicate_sku", "Ese SKU ya existe.", {
        sku: "SKU duplicado",
      });
    }

    const product: Product = {
      ...parsed.data,
      id: nextId("p", db.products),
      actualizadoEn: new Date().toISOString(),
    };
    db.products.push(product);
    return HttpResponse.json(product, { status: 201 });
  }),

  http.put("*/api/productos/:id", async ({ request, params }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = productUpdateSchema.safeParse({
      ...((await request.json()) as object),
      id: params.id,
    });
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    const product = db.products.find((item) => item.id === parsed.data.id);
    if (!product) return fail(404, "not_found", "Producto no encontrado.");

    if (
      parsed.data.sku &&
      db.products.some((item) => item.sku === parsed.data.sku && item.id !== product.id)
    ) {
      return fail(409, "duplicate_sku", "Ese SKU ya existe.", { sku: "SKU duplicado" });
    }

    Object.assign(product, parsed.data, { actualizadoEn: new Date().toISOString() });
    return HttpResponse.json(product);
  }),

  http.delete("*/api/productos/:id", async ({ request, params }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const product = getDb().products.find((item) => item.id === params.id);
    if (!product) return fail(404, "not_found", "Producto no encontrado.");
    product.activo = false;
    product.actualizadoEn = new Date().toISOString();
    return new HttpResponse(null, { status: 204 });
  }),

  // -------------------------------------------------------------- clientes
  http.get("*/api/clientes", async ({ request }) => {
    const { response } = guard(request, ACCESS.clientes);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al cargar clientes.");
    if (controls.forceEmpty) return HttpResponse.json([]);

    const q = text(new URL(request.url).searchParams.get("q"));
    return HttpResponse.json(
      getDb().customers.filter(
        (customer) => customer.activo && matches([customer.nombre, customer.email, customer.telefono], q),
      ),
    );
  }),

  http.post("*/api/clientes", async ({ request }) => {
    const auth = guard(request, SALES_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = customerInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    const customer: Customer = {
      ...parsed.data,
      id: nextId("c", db.customers),
      creadoEn: new Date().toISOString(),
    };
    db.customers.push(customer);
    return HttpResponse.json(customer, { status: 201 });
  }),

  http.put("*/api/clientes/:id", async ({ request, params }) => {
    const auth = guard(request, SALES_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = customerInputSchema.partial().safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const customer = getDb().customers.find((item) => item.id === params.id);
    if (!customer) return fail(404, "not_found", "Cliente no encontrado.");
    Object.assign(customer, parsed.data);
    return HttpResponse.json(customer);
  }),

  http.delete("*/api/clientes/:id", async ({ request, params }) => {
    const auth = guard(request, SALES_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const customer = getDb().customers.find((item) => item.id === params.id);
    if (!customer) return fail(404, "not_found", "Cliente no encontrado.");
    customer.activo = false;
    return new HttpResponse(null, { status: 204 });
  }),

  // ----------------------------------------------------------- proveedores
  http.get("*/api/proveedores", async ({ request }) => {
    const { response } = guard(request, ACCESS.proveedores);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al cargar proveedores.");
    if (controls.forceEmpty) return HttpResponse.json([]);

    const q = text(new URL(request.url).searchParams.get("q"));
    return HttpResponse.json(
      getDb().suppliers.filter(
        (supplier) => supplier.activo && matches([supplier.nombre, supplier.contacto, supplier.email], q),
      ),
    );
  }),

  http.post("*/api/proveedores", async ({ request }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = supplierInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    const supplier: Supplier = { ...parsed.data, id: nextId("s", db.suppliers) };
    db.suppliers.push(supplier);
    return HttpResponse.json(supplier, { status: 201 });
  }),

  http.put("*/api/proveedores/:id", async ({ request, params }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = supplierInputSchema.partial().safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const supplier = getDb().suppliers.find((item) => item.id === params.id);
    if (!supplier) return fail(404, "not_found", "Proveedor no encontrado.");
    Object.assign(supplier, parsed.data);
    return HttpResponse.json(supplier);
  }),

  http.delete("*/api/proveedores/:id", async ({ request, params }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const supplier = getDb().suppliers.find((item) => item.id === params.id);
    if (!supplier) return fail(404, "not_found", "Proveedor no encontrado.");
    supplier.activo = false;
    return new HttpResponse(null, { status: 204 });
  }),

  // --------------------------------------------------------------- ventas
  http.get("*/api/ventas", async ({ request }) => {
    const { response } = guard(request, ACCESS.ventas);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al cargar ventas.");
    if (controls.forceEmpty) return HttpResponse.json([]);

    const url = new URL(request.url);
    const q = text(url.searchParams.get("q"));
    const metodo = url.searchParams.get("metodo") ?? "";

    const items = getDb().sales
      .filter((sale) => {
        if (metodo && sale.metodoPago !== metodo) return false;
        return matches([sale.folio, sale.clienteNombre, sale.usuarioNombre], q);
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, 120);

    return HttpResponse.json(items);
  }),

  http.post("*/api/ventas", async ({ request }) => {
    const auth = guard(request, SALES_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = saleInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    const customer = db.customers.find((item) => item.id === parsed.data.clienteId);
    if (!customer) return fail(404, "not_found", "Cliente no encontrado.");

    const items = [];
    for (const line of parsed.data.items) {
      const product = db.products.find((item) => item.id === line.productoId);
      if (!product || !product.activo) {
        return fail(404, "not_found", "Uno de los productos ya no está disponible.");
      }
      if (product.stockActual < line.cantidad) {
        return fail(
          409,
          "insufficient_stock",
          `Stock insuficiente de ${product.nombre} (disponible: ${product.stockActual}).`,
          { items: `Stock insuficiente: ${product.sku}` },
        );
      }
      items.push({
        productoId: product.id,
        nombre: product.nombre,
        sku: product.sku,
        cantidad: line.cantidad,
        precioUnitario: product.precioVenta,
        subtotal: Number((product.precioVenta * line.cantidad).toFixed(2)),
      });
    }

    const seller = currentUser(request);
    const total = Number(items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));
    const folio = nextFolio("V", db.sales);

    const sale: Sale = {
      id: nextId("v", db.sales),
      folio,
      clienteId: customer.id,
      clienteNombre: customer.nombre,
      usuarioId: seller.id,
      usuarioNombre: seller.nombre,
      fecha: new Date().toISOString(),
      metodoPago: parsed.data.metodoPago,
      total,
      items,
    };

    for (const item of items) {
      const product = db.products.find((entry) => entry.id === item.productoId)!;
      upsertProductStock(product, -item.cantidad, `Venta ${folio}`, seller.id);
    }

    db.sales.push(sale);
    return HttpResponse.json(sale, { status: 201 });
  }),

  // -------------------------------------------------------------- compras
  http.get("*/api/ordenes", async ({ request }) => {
    const { response } = guard(request, ACCESS.ordenes);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al cargar órdenes.");
    if (controls.forceEmpty) return HttpResponse.json([]);

    const items = [...getDb().purchases].sort((a, b) => b.fecha.localeCompare(a.fecha));
    return HttpResponse.json(items);
  }),

  http.post("*/api/ordenes", async ({ request }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = purchaseInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    const supplier = db.suppliers.find((item) => item.id === parsed.data.proveedorId);
    if (!supplier) return fail(404, "not_found", "Proveedor no encontrado.");

    const items = [];
    for (const line of parsed.data.items) {
      const product = db.products.find((item) => item.id === line.productoId);
      if (!product) return fail(404, "not_found", "Producto no encontrado.");
      items.push({
        productoId: product.id,
        nombre: product.nombre,
        sku: product.sku,
        cantidad: line.cantidad,
        costoUnitario: line.costoUnitario,
        recibido: 0,
      });
    }

    const order: Purchase = {
      id: nextId("oc", db.purchases),
      folio: nextFolio("OC", db.purchases),
      proveedorId: supplier.id,
      proveedorNombre: supplier.nombre,
      estado: "borrador",
      fecha: new Date().toISOString(),
      entregaEstimada: parsed.data.entregaEstimada,
      notas: parsed.data.notas,
      total: Number(items.reduce((sum, item) => sum + item.costoUnitario * item.cantidad, 0).toFixed(2)),
      items,
    };

    db.purchases.push(order);
    return HttpResponse.json(order, { status: 201 });
  }),

  http.put("*/api/ordenes/:id", async ({ request, params }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const body = (await request.json()) as { estado?: unknown };
    const order = getDb().purchases.find((item) => item.id === params.id);
    if (!order) return fail(404, "not_found", "Orden no encontrada.");

    const nextStatus = body.estado;
    if (
      nextStatus !== "borrador" &&
      nextStatus !== "enviada" &&
      nextStatus !== "en_transito" &&
      nextStatus !== "cancelada"
    ) {
      return fail(422, "validation", "Estado de orden inválido.", { estado: "Estado inválido" });
    }
    if (order.estado === "recibida") {
      return fail(409, "invalid_state", "Una orden recibida no puede cambiar de estado.");
    }

    order.estado = nextStatus;
    return HttpResponse.json(order);
  }),

  http.post("*/api/ordenes/:id/recibir", async ({ request, params }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const order = getDb().purchases.find((item) => item.id === params.id);
    if (!order) return fail(404, "not_found", "Orden no encontrada.");
    if (order.estado === "recibida") {
      return fail(409, "invalid_state", "La orden ya fue recibida.");
    }
    if (order.estado === "cancelada") {
      return fail(409, "invalid_state", "No se puede recibir una orden cancelada.");
    }

    const parsed = receiveInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const user = currentUser(request);
    const db = getDb();

    for (const line of parsed.data.items) {
      const orderItem = order.items.find((item) => item.productoId === line.productoId);
      if (!orderItem) continue;
      const pending = orderItem.cantidad - orderItem.recibido;
      const quantity = Math.min(pending, line.cantidad);
      if (quantity <= 0) continue;

      orderItem.recibido += quantity;
      const product = db.products.find((item) => item.id === orderItem.productoId);
      if (product) {
        product.costoUnitario = orderItem.costoUnitario;
        upsertProductStock(product, quantity, `Recepción ${order.folio}`, user.id);
      }
    }

    const complete = order.items.every((item) => item.recibido >= item.cantidad);
    order.estado = complete ? "recibida" : "en_transito";
    return HttpResponse.json(order);
  }),

  // ------------------------------------------------------------ auditoría
  http.get("*/api/auditoria/areas", async ({ request }) => {
    const { response } = guard(request, ACCESS.auditoria);
    if (response) return response;
    await simulate();
    return HttpResponse.json(getDb().areas);
  }),

  http.get("*/api/auditoria", async ({ request }) => {
    const { response } = guard(request, ACCESS.auditoria);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al cargar auditoría.");
    if (controls.forceEmpty) return HttpResponse.json([]);

    const items = [...getDb().auditRecords].sort((a, b) => b.fecha.localeCompare(a.fecha));
    return HttpResponse.json(items);
  }),

  http.post("*/api/auditoria", async ({ request }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = auditRecordInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const area = getDb().areas.find((item) => item.id === parsed.data.areaId);
    if (!area) return fail(404, "not_found", "Área no encontrada.");

    const user = currentUser(request);
    const record: AuditRecord = {
      ...parsed.data,
      id: nextId("ar", getDb().auditRecords),
      areaNombre: area.nombre,
      fecha: new Date().toISOString(),
      usuarioId: user.id,
      usuarioNombre: user.nombre,
    };

    getDb().auditRecords.push(record);
    return HttpResponse.json(record, { status: 201 });
  }),

  http.get("*/api/auditoria/conteos", async ({ request }) => {
    const { response } = guard(request, ACCESS.auditoria);
    if (response) return response;
    await simulate();
    return HttpResponse.json(getDb().countTasks);
  }),

  http.put("*/api/auditoria/conteos/:id", async ({ request, params }) => {
    const auth = guard(request, STOCK_ROLES);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = countUpdateSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    const task = db.countTasks.find((item) => item.id === params.id);
    if (!task) return fail(404, "not_found", "Tarea de conteo no encontrada.");

    const difference = parsed.data.stockContado - task.stockSistema;
    task.stockContado = parsed.data.stockContado;
    task.estado = "completado";

    const product = db.products.find((item) => item.id === task.productoId);
    if (product && difference !== 0) {
      upsertProductStock(product, difference, `Ajuste por conteo ${task.areaNombre}`, currentUser(request).id);
    }

    return HttpResponse.json(task);
  }),

  // ------------------------------------------------------- movimientos
  http.get("*/api/movimientos", async ({ request }) => {
    const { response } = guard(request, ACCESS.movimientos);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al cargar movimientos.");
    if (controls.forceEmpty) return HttpResponse.json([]);

    return HttpResponse.json([...getDb().movements].slice(0, 60));
  }),

  // -------------------------------------------------------------- usuarios
  http.get("*/api/usuarios", async ({ request }) => {
    const { response } = guard(request, ACCESS.usuarios);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al cargar usuarios.");
    if (controls.forceEmpty) return HttpResponse.json([]);

    return HttpResponse.json(getDb().users);
  }),

  http.post("*/api/usuarios", async ({ request }) => {
    const auth = guard(request, ACCESS.usuarios);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = userInputSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    if (db.users.some((user) => user.email === parsed.data.email)) {
      return fail(409, "duplicate_email", "Ese correo ya está registrado.", {
        email: "Correo duplicado",
      });
    }

    const user: User = {
      ...parsed.data,
      id: nextId("u", db.users),
      creadoEn: new Date().toISOString(),
    };
    db.users.push(user);
    return HttpResponse.json(user, { status: 201 });
  }),

  http.put("*/api/usuarios/:id", async ({ request, params }) => {
    const auth = guard(request, ACCESS.usuarios);
    if (auth.response) return auth.response;
    await simulate();

    const parsed = userInputSchema.partial().safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const db = getDb();
    const user = db.users.find((item) => item.id === params.id);
    if (!user) return fail(404, "not_found", "Usuario no encontrado.");

    if (
      parsed.data.email &&
      db.users.some((item) => item.email === parsed.data.email && item.id !== user.id)
    ) {
      return fail(409, "duplicate_email", "Ese correo ya está registrado.", {
        email: "Correo duplicado",
      });
    }

    Object.assign(user, parsed.data);
    return HttpResponse.json(user);
  }),

  http.delete("*/api/usuarios/:id", async ({ request, params }) => {
    const auth = guard(request, ACCESS.usuarios);
    if (auth.response) return auth.response;
    await simulate();

    const user = getDb().users.find((item) => item.id === params.id);
    if (!user) return fail(404, "not_found", "Usuario no encontrado.");
    if (user.id === currentUser(request).id) {
      return fail(409, "self_delete", "No puedes desactivar tu propio usuario.");
    }
    user.activo = false;
    return new HttpResponse(null, { status: 204 });
  }),

  // ------------------------------------------------------------- reportes
  http.get("*/api/reportes", async ({ request }) => {
    const { response } = guard(request, ANALYTICS_ROLES);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al generar el reporte.");

    const url = new URL(request.url);
    const hasta = url.searchParams.get("hasta") ?? new Date().toISOString().slice(0, 10);
    const desdeDate = new Date(`${hasta}T00:00:00`);
    desdeDate.setDate(desdeDate.getDate() - 29);
    const desde = url.searchParams.get("desde") ?? desdeDate.toISOString().slice(0, 10);

    return HttpResponse.json(buildReport(desde, hasta));
  }),

  // ---------------------------------------------------------- pronósticos
  http.get("*/api/pronosticos", async ({ request }) => {
    const { response } = guard(request, ANALYTICS_ROLES);
    if (response) return response;
    const controls = await simulate();
    if (controls.forceError) return fail(503, "simulated", "Fallo simulado al calcular pronósticos.");

    const productoId = new URL(request.url).searchParams.get("productoId");
    if (productoId) {
      const forecast = buildForecast(productoId);
      if (!forecast) return fail(404, "not_found", "Producto no encontrado.");
      return HttpResponse.json(forecast);
    }

    return HttpResponse.json(buildForecasts());
  }),
];
