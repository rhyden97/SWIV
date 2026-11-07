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
  ["s_001", "Importadora Andina SRL", "Patricia Céspedes", "712-88990", "compras@andinaparts.bo", "Parque Industrial, Oruro", 12],
  ["s_002", "Baterías del Sur", "Nelson Arce", "734-55210", "ventas@bateriassur.bo", "Av. Villazón, La Paz", 5],
  ["s_003", "Lubricantes Altiplano", "Silvia Torrez", "705-44123", "pedidos@lubrialplano.bo", "El Alto, km 7", 3],
  ["s_004", "Repuestos Nippon", "Kenji Nakamura", "789-77001", "contacto@nipponrepuestos.bo", "Calle Japón 14, Santa Cruz", 15],
  ["s_005", "Frenos Bosch La Paz", "Mauricio Loza", "722-11664", "mauricio.loza@frenosbosch.bo", "Av. Arce 2360", 7],
  ["s_006", "Distribuidora Central Oruro", "Ruth Aguilar", "753-99004", "central@distriooruro.bo", "Oruro, calle Bolívar 33", 9],
];

const customers = [
  ["c_001", "Taller Mecánico San Miguel", "777-10234", "taller.sanmiguel@correo.bo", "Av. Buenos Aires 214, La Paz"],
  ["c_002", "Transportes Illimani", "712-44512", "compras@transillimani.bo", "Zona El Alto, calle 6 N° 44"],
  ["c_003", "María Quispe", "765-88301", "", "Villa Fátima, pasaje 3"],
  ["c_004", "Jorge Fernández", "701-22994", "jorge.fernandez@correo.bo", "Sopocachi, Av. 6 de Agosto 1220"],
  ["c_005", "Auto Servicio Chuquisaca", "734-11009", "administracion@aschuquisaca.bo", "Av. Petrolera, km 3"],
  ["c_006", "Lucía Mamani", "789-55123", "", "Zona Sur, calle 30"],
  ["c_007", "Distribuidora El Tornillo", "722-66410", "ventas@eltornillo.bo", "Mercado Uyustus, pasillo 12"],
  ["c_008", "Carlos Rojas", "744-90877", "carlos.rojas@correo.bo", "Alto Obrajes, calle 20"],
  ["c_009", "Flota Valles", "776-33021", "logistica@flotavalles.bo", "Carretera a Cochabamba, km 8"],
  ["c_010", "Ana Belén Ortiz", "799-11245", "", "Miraflores, calle Tarapacá 88"],
];

// [id, nombre, sku, categoria, stock, minimo, precio, costo, ubicacion, abc, unidad]
const products = [
  ["p_001", "Batería 75 Ah libre de mantenimiento", "BAT-75AH-01", "baterias", 8, 4, 870, 610, "A-01", "A", "unidad"],
  ["p_002", "Batería 90 Ah para camión", "BAT-90AH-02", "baterias", 3, 3, 1240, 880, "A-02", "A", "unidad"],
  ["p_003", "Batería 45 Ah compacto", "BAT-45AH-03", "baterias", 0, 4, 690, 470, "A-03", "B", "unidad"],
  ["p_004", "Pastillas de freno cerámicas", "BRK-PAD-CER", "frenos", 14, 6, 320, 190, "B-01", "A", "juego"],
  ["p_005", "Disco de freno ventilado 280 mm", "BRK-DIS-280", "frenos", 6, 4, 540, 350, "B-02", "B", "par"],
  ["p_006", "Líquido de frenos DOT 4", "BRK-DOT4-500", "frenos", 22, 10, 55, 28, "B-03", "C", "unidad"],
  ["p_007", "Aceite 5W-30 sintético 4 L", "OIL-5W30-4L", "lubricantes", 18, 8, 285, 190, "C-01", "A", "litro"],
  ["p_008", "Aceite 10W-40 semisintético 4 L", "OIL-10W40-4L", "lubricantes", 11, 8, 210, 140, "C-02", "B", "litro"],
  ["p_009", "Aceite ATF Dexron III 1 L", "OIL-ATF-1L", "lubricantes", 26, 12, 75, 42, "C-03", "C", "litro"],
  ["p_010", "Grasa multipropósito 1 kg", "GRASA-MP-1KG", "lubricantes", 9, 6, 62, 33, "C-04", "C", "unidad"],
  ["p_011", "Filtro de aceite", "FLT-ACE-4967", "filtros", 30, 12, 42, 21, "D-01", "A", "unidad"],
  ["p_012", "Filtro de aire", "FLT-AIR-82", "filtros", 16, 10, 68, 36, "D-02", "B", "unidad"],
  ["p_013", "Filtro de combustible", "FLT-COMB-72", "filtros", 7, 10, 95, 54, "D-03", "B", "unidad"],
  ["p_014", "Bujía de iridio", "BUJ-IRD-IX4", "encendido", 24, 12, 78, 44, "E-01", "B", "unidad"],
  ["p_015", "Bujía de platino", "BUJ-PLA-BKR6", "encendido", 5, 12, 46, 24, "E-02", "C", "juego"],
  ["p_016", "Bobina de encendido 12 V", "BOB-12V-14", "encendido", 4, 3, 380, 245, "E-03", "B", "unidad"],
  ["p_017", "Amortiguador delantero", "AMO-DEL-COR", "suspension", 6, 4, 460, 300, "F-01", "B", "par"],
  ["p_018", "Rótula de suspensión", "ROT-TER-01", "suspension", 10, 5, 180, 105, "F-02", "C", "unidad"],
  ["p_019", "Buje de barra estabilizadora", "BUJE-BAR-02", "suspension", 18, 8, 65, 32, "F-03", "C", "par"],
  ["p_020", "Limpiaparabrisas 20 pulgadas", "LIMP-20IN", "accesorios", 12, 6, 45, 22, "G-01", "C", "unidad"],
  ["p_021", "Foco halógeno H4 55 W", "FOCO-H4-55", "accesorios", 0, 6, 38, 18, "G-02", "C", "par"],
  ["p_022", "Escobilla limpiaparabrisas 6 L", "ESC-6L", "accesorios", 5, 4, 24, 11, "G-03", "C", "unidad"],
];

const areas = [
  ["a_001", "Recepción", "Descarga, verificación y etiquetado de mercadería.", "Marisol Chávez"],
  ["a_002", "Estantería A", "Baterías y productos de alto valor.", "Hernán Córdova"],
  ["a_003", "Estantería B", "Frenos, filtros y encendido.", "Marisol Chávez"],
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
    id, nombre, `Repuesto ${nombre.toLowerCase()} para taller.`, sku, categoria, stock, minimo,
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
    ["l_001", "p_009", "L-ATF-2401", 6, dateAhead(18)],
    ["l_002", "p_007", "L-5W30-2402", 8, dateAhead(26)],
    ["l_003", "p_006", "L-DOT4-2403", 12, dateAhead(64)],
    ["l_004", "p_008", "L-10W40-2404", 5, dateAhead(88)],
    ["l_005", "p_010", "L-GRASA-2405", 3, dateAhead(140)],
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
      "Falta rotular dos estantes de filtros.",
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
