#!/usr/bin/env node
/**
 * Genera `migrations/0002_seed.sql` con datos sintéticos reproducibles.
 * Las fechas se calculan con `now` de SQLite para que el seed no envejezca.
 *
 * Uso: node ./scripts/generate-seed.mjs
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = join(__dirname, "..", "migrations", "0002_seed.sql");

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const next = mulberry32(20261209);
const int = (min, max) => Math.floor(next() * (max - min + 1)) + min;
const pick = (items) => items[Math.floor(next() * items.length)];

const raw = (sql) => ({ __raw: sql });
const q = (value) => {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "object" && value.__raw) return value.__raw;
  if (typeof value === "number") return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
};
const now = (days, hours = 0) =>
  raw(`strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-${days} days', '-${hours} hours')`);
const dateAhead = (days) =>
  raw(`date('now', '${days >= 0 ? "+" : "-"}${Math.abs(days)} days')`);
const createdAt = (days) => raw(`strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-${days} days')`);

const lines = [
  "-- SWGVI v2 · seed determinista (generado por scripts/generate-seed.mjs)",
  "PRAGMA foreign_keys = OFF;",
  "DELETE FROM venta_items; DELETE FROM ventas; DELETE FROM orden_compra_items;",
  "DELETE FROM ordenes_compra; DELETE FROM movimientos_inventario; DELETE FROM tareas_conteo;",
  "DELETE FROM registros_5s; DELETE FROM lotes_producto; DELETE FROM productos;",
  "DELETE FROM clientes; DELETE FROM proveedores; DELETE FROM areas_almacen; DELETE FROM usuarios;",
  "",
];

const users = [
  ["u_001", "Rodrigo Salazar", "rodrigo.salazar@swgvi.bo", "administrador", 1, 520],
  ["u_002", "Marisol Chávez", "marisol.chavez@swgvi.bo", "almacen", 1, 430],
  ["u_003", "Diego Terceros", "diego.terceros@swgvi.bo", "ventas", 1, 380],
  ["u_004", "Auditoría Interna", "auditoria@swgvi.bo", "visitante", 1, 300],
  ["u_005", "Gabriela Paredes", "gabriela.paredes@swgvi.bo", "ventas", 0, 260],
  ["u_006", "Hernán Córdova", "hernan.cordova@swgvi.bo", "almacen", 0, 210],
];

const suppliers = [
  ["s_001", "Distribuidora El Constructor", "Patricia Céspedes", "712-88990", "compras@elconstructor.bo", "Parque Industrial, Oruro", 12],
  ["s_002", "Ferretería Central", "Nelson Arce", "734-55210", "ventas@ferreteriacentral.bo", "Av. Villazón, La Paz", 5],
  ["s_003", "Importadora Andina SRL", "Silvia Torrez", "705-44123", "pedidos@andinaparts.bo", "El Alto, km 7", 3],
  ["s_004", "Cementos del Altiplano", "Ruth Aguilar", "753-99004", "pedidos@cementosaltiplano.bo", "Viacha, carretera km 4", 9],
  ["s_005", "Pinturas Andinas", "Mauricio Loza", "722-11664", "mauricio.loza@pinturasandinas.bo", "Av. Arce 2360", 7],
  ["s_006", "Electro Sur", "Kenji Nakamura", "789-77001", "contacto@electrosur.bo", "Calle Japón 14, Santa Cruz", 15],
];

const customers = [
  ["c_001", "Constructora Illimani", "777-10234", "compras@constructoraillimani.bo", "Av. Buenos Aires 214, La Paz"],
  ["c_002", "Taller San Miguel", "712-44512", "taller.sanmiguel@correo.bo", "Zona El Alto, calle 6 N° 44"],
  ["c_003", "María Quispe", "765-88301", "", "Villa Fátima, pasaje 3"],
  ["c_004", "Jorge Fernández", "701-22994", "jorge.fernandez@correo.bo", "Sopocachi, Av. 6 de Agosto 1220"],
  ["c_005", "Cooperativa El Progreso", "734-11009", "administracion@elprogreso.bo", "Av. Petrolera, km 3"],
  ["c_006", "Lucía Mamani", "789-55123", "", "Zona Sur, calle 30"],
  ["c_007", "Distribuidora El Tornillo", "722-66410", "ventas@eltornillo.bo", "Mercado Uyustus, pasillo 12"],
  ["c_008", "Carlos Rojas", "744-90877", "carlos.rojas@correo.bo", "Alto Obrajes, calle 20"],
  ["c_009", "Condominio Los Álamos", "776-33021", "administracion@losalamos.bo", "Calacoto, calle 15"],
  ["c_010", "Ana Belén Ortiz", "799-11245", "", "Miraflores, calle Tarapacá 88"],
];

// [id, nombre, sku, categoria, stock, minimo, precio, costo, ubicacion, abc, unidad]
const products = [
  ["p_001", "Taladro percutor 650 W", "HER-TAL-650", "herramientas", 6, 3, 620, 410, "A-01", "A", "unidad"],
  ["p_002", "Juego de llaves combinadas 12 pzas", "HER-LLA-12", "herramientas", 9, 4, 340, 210, "A-02", "A", "juego"],
  ["p_003", "Martillo carpintero 16 oz", "HER-MAR-16", "herramientas", 14, 6, 85, 48, "A-03", "B", "unidad"],
  ["p_004", "Juego de destornilladores 6 pzas", "HER-DES-06", "herramientas", 11, 6, 120, 68, "A-04", "B", "juego"],
  ["p_005", "Sierra circular 1400 W", "HER-SIE-1400", "herramientas", 2, 2, 980, 690, "A-05", "B", "unidad"],
  ["p_006", "Cable THHN 12 AWG 100 m", "ELE-CAB-12", "electricidad", 8, 4, 480, 330, "B-01", "A", "rollo"],
  ["p_007", "Interruptor simple 10 A", "ELE-INT-10", "electricidad", 30, 12, 18, 9, "B-02", "C", "unidad"],
  ["p_008", "Tomacorriente doble 10 A", "ELE-TOM-10", "electricidad", 0, 10, 24, 12, "B-03", "C", "unidad"],
  ["p_009", "Foco LED 9 W E27", "ELE-LED-09", "electricidad", 40, 15, 22, 11, "B-04", "C", "unidad"],
  ["p_010", "Cinta aislante 19 mm", "ELE-CIN-19", "electricidad", 25, 10, 8, 4, "B-05", "C", "unidad"],
  ["p_011", "Breaker 2P 20 A", "ELE-BRK-20", "electricidad", 4, 3, 95, 58, "B-06", "B", "unidad"],
  ["p_012", "Tubo PVC 1/2\" x 3 m", "PLO-TUB-12", "plomeria", 20, 10, 32, 18, "C-01", "B", "unidad"],
  ["p_013", "Codo PVC 90° 1/2\"", "PLO-COD-12", "plomeria", 35, 15, 6, 3, "C-02", "C", "unidad"],
  ["p_014", "Llave de paso 1/2\"", "PLO-LLA-12", "plomeria", 9, 5, 48, 27, "C-03", "C", "unidad"],
  ["p_015", "Silicona sanitaria 300 ml", "PLO-SIL-300", "plomeria", 12, 6, 38, 21, "C-04", "C", "unidad"],
  ["p_016", "Cinta de teflón 12 mm", "PLO-TEF-12", "plomeria", 40, 15, 5, 2, "C-05", "C", "unidad"],
  ["p_017", "Látex interior blanco 4 L", "PIN-LAT-4L", "pintura", 14, 6, 210, 135, "D-01", "A", "unidad"],
  ["p_018", "Esmalte sintético 1 L", "PIN-ESM-1L", "pintura", 10, 5, 78, 44, "D-02", "B", "litro"],
  ["p_019", "Brocha 3 pulgadas", "PIN-BRO-03", "pintura", 18, 8, 24, 12, "D-03", "C", "unidad"],
  ["p_020", "Rodillo 9 pulgadas", "PIN-ROD-09", "pintura", 8, 6, 35, 19, "D-04", "C", "unidad"],
  ["p_021", "Thinner 1 L", "PIN-THI-1L", "pintura", 0, 6, 28, 15, "D-05", "C", "litro"],
  ["p_022", "Clavos 2 pulgadas 1 kg", "FIJ-CLA-2", "fijaciones", 25, 10, 18, 9, "E-01", "C", "kg"],
  ["p_023", "Tornillos autorroscantes 1\" x100", "FIJ-TOR-100", "fijaciones", 16, 8, 22, 11, "E-02", "C", "caja"],
  ["p_024", "Tarugos 8 mm x50", "FIJ-TAR-050", "fijaciones", 12, 6, 14, 7, "E-03", "C", "caja"],
  ["p_025", "Bisagra 3 pulgadas", "FIJ-BIS-03", "fijaciones", 30, 12, 12, 6, "E-04", "C", "par"],
  ["p_026", "Candado 40 mm", "FIJ-CAN-40", "fijaciones", 7, 4, 65, 38, "E-05", "B", "unidad"],
  ["p_027", "Cemento Portland 50 kg", "CON-CEM-50", "construccion", 6, 4, 58, 46, "F-01", "A", "bolsa"],
  ["p_028", "Yeso de construcción 25 kg", "CON-YES-25", "construccion", 4, 3, 32, 20, "F-02", "B", "bolsa"],
  ["p_029", "Manguera de jardín 15 m", "JAR-MAN-15", "jardin", 5, 3, 95, 55, "G-01", "C", "rollo"],
  ["p_030", "Semilla de césped 1 kg", "JAR-SEM-1", "jardin", 3, 3, 42, 24, "G-02", "C", "bolsa"],
];

const areas = [
  ["a_001", "Recepción", "Descarga, verificación y etiquetado de mercadería.", "Marisol Chávez"],
  ["a_002", "Estantería A", "Herramientas eléctricas y productos de alto valor.", "Hernán Córdova"],
  ["a_003", "Estantería B", "Electricidad, plomería y fijaciones.", "Marisol Chávez"],
  ["a_004", "Zona de despacho", "Pedidos listos para entrega y mostrador.", "Diego Terceros"],
];

function insert(table, columns, rows) {
  if (rows.length === 0) return;
  for (let index = 0; index < rows.length; index += 40) {
    const chunk = rows.slice(index, index + 40);
    lines.push(
      `INSERT INTO ${table} (${columns.join(", ")}) VALUES\n${chunk
        .map((row) => `  (${row.map(q).join(", ")})`)
        .join(",\n")};`,
    );
  }
}

insert(
  "usuarios",
  ["id", "nombre", "email", "rol", "activo", "creado_en"],
  users.map(([id, nombre, email, rol, activo, days]) => [id, nombre, email, rol, activo, createdAt(days)]),
);

insert(
  "proveedores",
  ["id", "nombre", "contacto", "telefono", "email", "direccion", "lead_time_dias", "activo"],
  suppliers.map((row) => [...row, 1]),
);

insert(
  "clientes",
  ["id", "nombre", "telefono", "email", "direccion", "activo", "creado_en"],
  customers.map(([id, nombre, telefono, email, direccion]) => [
    id, nombre, telefono, email, direccion, 1, createdAt(int(30, 300)),
  ]),
);

insert(
  "productos",
  ["id", "nombre", "descripcion", "sku", "categoria", "stock_actual", "stock_minimo",
    "precio_venta", "costo_unitario", "proveedor_id", "clasificacion_abc",
    "punto_reorden", "eoq", "ubicacion", "unidad_medida", "activo", "actualizado_en"],
  products.map(([id, nombre, sku, categoria, stock, minimo, precio, costo, ubicacion, abc, unidad], index) => [
    id, nombre, `Artículo de ferretería: ${nombre.toLowerCase()}.`, sku, categoria, stock, minimo,
    precio, costo, suppliers[index % suppliers.length][0], abc, minimo * 2,
    Math.max(10, Math.round(minimo * 2.5)), ubicacion, unidad, 1, createdAt(int(0, 12)),
  ]),
);

insert(
  "areas_almacen",
  ["id", "nombre", "descripcion", "responsable"],
  areas,
);

// ---------------------------------------------------------------- ventas
const sales = [];
const saleItems = [];
let saleCounter = 0;
const sellers = ["u_001", "u_003"];
const paymentMethods = ["efectivo", "efectivo", "qr", "tarjeta", "efectivo", "qr", "credito", "tarjeta"];

for (let day = 74; day >= 0; day -= 1) {
  const orders = int(3, 6);
  for (let order = 0; order < orders; order += 1) {
    saleCounter += 1;
    const saleId = `v_${String(saleCounter).padStart(4, "0")}`;
    const folio = `V-${String(saleCounter).padStart(4, "0")}`;
    const customer = pick(customers)[0];
    const seller = pick(sellers);
    const hour = int(9, 19);
    const used = new Set();
    let total = 0;

    const itemCount = int(1, 3);
    for (let item = 0; item < itemCount; item += 1) {
      let product = pick(products);
      let guard = 0;
      while (used.has(product[0]) && guard < 6) {
        product = pick(products);
        guard += 1;
      }
      if (used.has(product[0])) continue;
      used.add(product[0]);

      const quantity = product[6] > 500 ? int(1, 2) : int(1, 4);
      const subtotal = Number((product[6] * quantity).toFixed(2));
      total += subtotal;
      saleItems.push([
        `vi_${String(saleCounter).padStart(4, "0")}_${item + 1}`,
        saleId,
        product[0],
        product[1],
        product[2],
        quantity,
        product[6],
        subtotal,
      ]);
    }

    sales.push([
      saleId,
      folio,
      customer,
      seller,
      now(day, hour),
      pick(paymentMethods),
      Number(total.toFixed(2)),
    ]);
  }
}

insert("ventas", ["id", "folio", "cliente_id", "usuario_id", "fecha", "metodo_pago", "total"], sales);
insert(
  "venta_items",
  ["id", "venta_id", "producto_id", "nombre", "sku", "cantidad", "precio_unitario", "subtotal"],
  saleItems,
);

// ---------------------------------------------------------------- compras
const statuses = ["borrador", "enviada", "en_transito", "recibida", "recibida", "recibida", "cancelada", "enviada", "en_transito", "recibida", "borrador", "recibida"];
const orders = [];
const orderItems = [];
statuses.forEach((estado, index) => {
  const id = `oc_${String(index + 1).padStart(3, "0")}`;
  const supplier = suppliers[index % suppliers.length];
  const itemCount = int(1, 3);
  const used = new Set();
  let total = 0;
  const items = [];

  for (let item = 0; item < itemCount; item += 1) {
    let product = pick(products);
    let guard = 0;
    while (used.has(product[0]) && guard < 5) {
      product = pick(products);
      guard += 1;
    }
    if (used.has(product[0])) continue;
    used.add(product[0]);

    const quantity = int(4, 24);
    total += product[7] * quantity;
    items.push([
      `oci_${String(index + 1).padStart(3, "0")}_${item + 1}`,
      id,
      product[0],
      quantity,
      product[7],
      estado === "recibida" ? quantity : 0,
    ]);
  }

  orders.push([
    id,
    `OC-${String(index + 1).padStart(4, "0")}`,
    supplier[0],
    estado,
    now(int(1, 40), int(9, 17)),
    dateAhead(int(-5, 14)),
    index % 3 === 0 ? "Reposición de stock mínimo." : "",
    Number(total.toFixed(2)),
  ]);
  orderItems.push(...items);
});

insert(
  "ordenes_compra",
  ["id", "folio", "proveedor_id", "estado", "fecha", "entrega_estimada", "notas", "total"],
  orders,
);
insert(
  "orden_compra_items",
  ["id", "orden_id", "producto_id", "cantidad", "costo_unitario", "recibido"],
  orderItems,
);

// ------------------------------------------------------------- inventario
insert(
  "lotes_producto",
  ["id", "producto_id", "lote", "cantidad", "vence_en"],
  [
    ["l_001", "p_017", "L-LATEX-2401", 6, dateAhead(18)],
    ["l_002", "p_018", "L-ESMALTE-2402", 8, dateAhead(26)],
    ["l_003", "p_021", "L-THINNER-2403", 12, dateAhead(64)],
    ["l_004", "p_015", "L-SILICONA-2404", 5, dateAhead(88)],
    ["l_005", "p_030", "L-CESPED-2405", 3, dateAhead(140)],
  ],
);

const movements = Array.from({ length: 24 }, (_, index) => {
  const product = products[int(0, products.length - 1)];
  const tipos = ["entrada", "salida", "ajuste", "recepcion"];
  const tipo = tipos[int(0, tipos.length - 1)];
  const cantidad = tipo === "salida" ? -int(1, 5) : int(1, 12);
  return [
    `m_seed_${String(index + 1).padStart(3, "0")}`,
    product[0],
    tipo,
    cantidad,
    Math.max(0, product[4] + cantidad),
    tipo === "recepcion" ? "Recepción de orden de compra" : tipo === "ajuste" ? "Ajuste por conteo cíclico" : tipo === "entrada" ? "Carga de proveedor" : "Venta en mostrador",
    pick(["u_001", "u_002", "u_003"]),
    now(int(0, 25), int(8, 18)),
  ];
});
insert(
  "movimientos_inventario",
  ["id", "producto_id", "tipo", "cantidad", "stock_resultante", "motivo", "usuario_id", "fecha"],
  movements,
);

const audits = Array.from({ length: 14 }, (_, index) => {
  const area = areas[index % areas.length];
  return [
    `ar_${String(index + 1).padStart(3, "0")}`,
    area[0],
    int(62, 98),
    pick([
      "Pasillos despejados y señalización completa.",
      "Falta rotular dos estantes de fijaciones.",
      "Se detectó polvo acumulado en la parte superior de estanterías.",
      "Herramientas de conteo fuera de su lugar al cierre.",
      "Buen orden general; pendiente actualizar el tablero 5S.",
    ]),
    index % 3 === 0 ? `evidencia-${area[0]}-${index + 1}.jpg` : null,
    pick(["u_001", "u_002", "u_003"]),
    now(int(0, 70), int(8, 17)),
  ];
});
insert(
  "registros_5s",
  ["id", "area_id", "puntaje", "observaciones", "evidencia_key", "usuario_id", "fecha"],
  audits,
);

const countTasks = Array.from({ length: 10 }, (_, index) => {
  const product = products[index % products.length];
  const area = areas[index % areas.length];
  const estado = pick(["pendiente", "pendiente", "en_proceso", "completado"]);
  const counted = estado === "completado" ? Math.max(0, product[4] + int(-2, 2)) : null;
  return [
    `ct_${String(index + 1).padStart(3, "0")}`,
    product[0],
    area[0],
    product[4],
    counted,
    estado,
  ];
});
insert(
  "tareas_conteo",
  ["id", "producto_id", "area_id", "stock_sistema", "stock_contado", "estado"],
  countTasks,
);

lines.push("PRAGMA foreign_keys = ON;", "");

writeFileSync(OUTPUT, lines.join("\n"), "utf8");
console.log(`Seed generado: ${OUTPUT}`);
console.log(`Ventas: ${sales.length} · líneas: ${saleItems.length} · órdenes: ${orders.length}`);
