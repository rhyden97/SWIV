import type {
  Area,
  AuditRecord,
  CountTask,
  Customer,
  Movement,
  Product,
  Purchase,
  PurchaseStatus,
  Sale,
  Supplier,
  User,
  PaymentMethod,
} from "@/lib/contracts";
import { createRandom } from "./rng";
import type { InMemoryDb, LotRecord } from "./types";

function pad(value: number, size = 3): string {
  return String(value).padStart(size, "0");
}

function iso(date: Date): string {
  return date.toISOString();
}

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function daysAgo(days: number, hour = 12, minute = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function daysAhead(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateOnly(date);
}

interface ProductSeed {
  nombre: string;
  sku: string;
  categoria: Product["categoria"];
  stockActual: number;
  stockMinimo: number;
  precioVenta: number;
  costoUnitario: number;
  ubicacion: string;
  clasificacionAbc: Product["clasificacionAbc"];
  descripcion: string;
  unidadMedida?: Product["unidadMedida"];
}

const PRODUCT_SEEDS: ProductSeed[] = [
  { nombre: "Batería 75 Ah libre de mantenimiento", sku: "BAT-75AH-01", categoria: "baterias", stockActual: 8, stockMinimo: 4, precioVenta: 870, costoUnitario: 610, ubicacion: "A-01", clasificacionAbc: "A", descripcion: "12 V, 75 Ah, bornes estándar. Garantía 18 meses." },
  { nombre: "Batería 90 Ah para camión", sku: "BAT-90AH-02", categoria: "baterias", stockActual: 3, stockMinimo: 3, precioVenta: 1240, costoUnitario: 880, ubicacion: "A-02", clasificacionAbc: "A", descripcion: "12 V, 90 Ah, placas reforzadas para flota pesada." },
  { nombre: "Batería 45 Ah compacto", sku: "BAT-45AH-03", categoria: "baterias", stockActual: 0, stockMinimo: 4, precioVenta: 690, costoUnitario: 470, ubicacion: "A-03", clasificacionAbc: "B", descripcion: "12 V, 45 Ah para vehículos livianos." },
  { nombre: "Pastillas de freno cerámicas", sku: "BRK-PAD-CER", categoria: "frenos", stockActual: 14, stockMinimo: 6, precioVenta: 320, costoUnitario: 190, ubicacion: "B-01", clasificacionAbc: "A", descripcion: "Juego delantero, baja generación de polvo." },
  { nombre: "Disco de freno ventilado 280 mm", sku: "BRK-DIS-280", categoria: "frenos", stockActual: 6, stockMinimo: 4, precioVenta: 540, costoUnitario: 350, ubicacion: "B-02", clasificacionAbc: "B", descripcion: "Par de discos ventilados, 280 mm." },
  { nombre: "Líquido de frenos DOT 4", sku: "BRK-DOT4-500", categoria: "frenos", stockActual: 22, stockMinimo: 10, precioVenta: 55, costoUnitario: 28, ubicacion: "B-03", clasificacionAbc: "C", descripcion: "Frasco de 500 ml, punto de ebullición 230 °C.", unidadMedida: "unidad" },
  { nombre: "Aceite 5W-30 sintético 4 L", sku: "OIL-5W30-4L", categoria: "lubricantes", stockActual: 18, stockMinimo: 8, precioVenta: 285, costoUnitario: 190, ubicacion: "C-01", clasificacionAbc: "A", descripcion: "API SP, cambio extendido hasta 10 000 km.", unidadMedida: "litro" },
  { nombre: "Aceite 10W-40 semisintético 4 L", sku: "OIL-10W40-4L", categoria: "lubricantes", stockActual: 11, stockMinimo: 8, precioVenta: 210, costoUnitario: 140, ubicacion: "C-02", clasificacionAbc: "B", descripcion: "API SN, uso mixto ciudad y carretera.", unidadMedida: "litro" },
  { nombre: "Aceite ATF Dexron III 1 L", sku: "OIL-ATF-1L", categoria: "lubricantes", stockActual: 26, stockMinimo: 12, precioVenta: 75, costoUnitario: 42, ubicacion: "C-03", clasificacionAbc: "C", descripcion: "Para cajas automáticas y dirección hidráulica.", unidadMedida: "litro" },
  { nombre: "Grasa multipropósito 1 kg", sku: "GRASA-MP-1KG", categoria: "lubricantes", stockActual: 9, stockMinimo: 6, precioVenta: 62, costoUnitario: 33, ubicacion: "C-04", clasificacionAbc: "C", descripcion: "Litio EP-2, resistente al agua.", unidadMedida: "unidad" },
  { nombre: "Filtro de aceite", sku: "FLT-ACE-4967", categoria: "filtros", stockActual: 30, stockMinimo: 12, precioVenta: 42, costoUnitario: 21, ubicacion: "D-01", clasificacionAbc: "A", descripcion: "Rosca 3/4-16, válvula antidrenaje." },
  { nombre: "Filtro de aire", sku: "FLT-AIR-82", categoria: "filtros", stockActual: 16, stockMinimo: 10, precioVenta: 68, costoUnitario: 36, ubicacion: "D-02", clasificacionAbc: "B", descripcion: "Panel de papel plisado, alto flujo." },
  { nombre: "Filtro de combustible", sku: "FLT-COMB-72", categoria: "filtros", stockActual: 7, stockMinimo: 10, precioVenta: 95, costoUnitario: 54, ubicacion: "D-03", clasificacionAbc: "B", descripcion: "Línea de 8 mm con clip rápido." },
  { nombre: "Bujía de iridio", sku: "BUJ-IRD-IX4", categoria: "encendido", stockActual: 24, stockMinimo: 12, precioVenta: 78, costoUnitario: 44, ubicacion: "E-01", clasificacionAbc: "B", descripcion: "Electrodo central de 0,6 mm, larga vida." },
  { nombre: "Bujía de platino", sku: "BUJ-PLA-BKR6", categoria: "encendido", stockActual: 5, stockMinimo: 12, precioVenta: 46, costoUnitario: 24, ubicacion: "E-02", clasificacionAbc: "C", descripcion: "Equivalente BKR6EGP, 4 unidades." },
  { nombre: "Bobina de encendido 12 V", sku: "BOB-12V-14", categoria: "encendido", stockActual: 4, stockMinimo: 3, precioVenta: 380, costoUnitario: 245, ubicacion: "E-03", clasificacionAbc: "B", descripcion: "Encendido directo, conector de 4 pines." },
  { nombre: "Amortiguador delantero", sku: "AMO-DEL-COR", categoria: "suspension", stockActual: 6, stockMinimo: 4, precioVenta: 460, costoUnitario: 300, ubicacion: "F-01", clasificacionAbc: "B", descripcion: "Gas presurizado, par delantero." },
  { nombre: "Rótula de suspensión", sku: "ROT-TER-01", categoria: "suspension", stockActual: 10, stockMinimo: 5, precioVenta: 180, costoUnitario: 105, ubicacion: "F-02", clasificacionAbc: "C", descripcion: "Terminal inferior, grasa de por vida." },
  { nombre: "Buje de barra estabilizadora", sku: "BUJE-BAR-02", categoria: "suspension", stockActual: 18, stockMinimo: 8, precioVenta: 65, costoUnitario: 32, ubicacion: "F-03", clasificacionAbc: "C", descripcion: "Poliuretano, 22 mm, par." },
  { nombre: "Limpiaparabrisas 20 pulgadas", sku: "LIMP-20IN", categoria: "accesorios", stockActual: 12, stockMinimo: 6, precioVenta: 45, costoUnitario: 22, ubicacion: "G-01", clasificacionAbc: "C", descripcion: "Goma de grafito, adaptador universal." },
  { nombre: "Foco halógeno H4 55 W", sku: "FOCO-H4-55", categoria: "accesorios", stockActual: 0, stockMinimo: 6, precioVenta: 38, costoUnitario: 18, ubicacion: "G-02", clasificacionAbc: "C", descripcion: "Luz blanca 4300 K, par." },
  { nombre: "Escobilla limpiaparabrisas 6 L", sku: "ESC-6L", categoria: "accesorios", stockActual: 5, stockMinimo: 4, precioVenta: 24, costoUnitario: 11, ubicacion: "G-03", clasificacionAbc: "C", descripcion: "Recambio para bomba de agua." },
];

const CUSTOMERS = [
  ["Taller Mecánico San Miguel", "777-10234", "taller.sanmiguel@correo.bo", "Av. Buenos Aires 214, La Paz"],
  ["Transportes Illimani", "712-44512", "compras@transillimani.bo", "Zona El Alto, calle 6 N° 44"],
  ["María Quispe", "765-88301", "", "Villa Fátima, pasaje 3"],
  ["Jorge Fernández", "701-22994", "jorge.fernandez@correo.bo", "Sopocachi, Av. 6 de Agosto 1220"],
  ["Auto Servicio Chuquisaca", "734-11009", "administracion@aschuquisaca.bo", "Av. Petrolera, km 3"],
  ["Lucía Mamani", "789-55123", "", "Zona Sur, calle 30"],
  ["Distribuidora El Tornillo", "722-66410", "ventas@eltornillo.bo", "Mercado Uyustus, pasillo 12"],
  ["Carlos Rojas", "744-90877", "carlos.rojas@correo.bo", "Alto Obrajes, calle 20"],
  ["Flota Valles", "776-33021", "logistica@flotavalles.bo", "Carretera a Cochabamba, km 8"],
  ["Ana Belén Ortiz", "799-11245", "", "Miraflores, calle Tarapacá 88"],
] as const;

const SUPPLIERS = [
  ["Importadora Andina SRL", "Patricia Céspedes", "712-88990", "compras@andinaparts.bo", "Parque Industrial, Oruro", 12],
  ["Baterías del Sur", "Nelson Arce", "734-55210", "ventas@bateriassur.bo", "Av. Villazón, La Paz", 5],
  ["Lubricantes Altiplano", "Silvia Torrez", "705-44123", "pedidos@lubrialplano.bo", "El Alto, km 7", 3],
  ["Repuestos Nippon", "Kenji Nakamura", "789-77001", "contacto@nipponrepuestos.bo", "Calle Japón 14, Santa Cruz", 15],
  ["Frenos Bosch La Paz", "Mauricio Loza", "722-11664", "mauricio.loza@frenosbosch.bo", "Av. Arce 2360", 7],
  ["Distribuidora Central Oruro", "Ruth Aguilar", "753-99004", "central@distriooruro.bo", "Oruro, calle Bolívar 33", 9],
] as const;

const USER_SEEDS: Array<[string, string, User["rol"], boolean]> = [
  ["Rodrigo Salazar", "rodrigo.salazar@swgvi.bo", "administrador", true],
  ["Marisol Chávez", "marisol.chavez@swgvi.bo", "almacen", true],
  ["Diego Terceros", "diego.terceros@swgvi.bo", "ventas", true],
  ["Auditoría Interna", "auditoria@swgvi.bo", "visitante", true],
  ["Gabriela Paredes", "gabriela.paredes@swgvi.bo", "ventas", false],
  ["Hernán Córdova", "hernan.cordova@swgvi.bo", "almacen", false],
];

const AREAS = [
  ["Recepción", "Descarga, verificación y etiquetado de mercadería.", "Marisol Chávez"],
  ["Estantería A", "Baterías y productos de alto valor.", "Hernán Córdova"],
  ["Estantería B", "Frenos, filtros y encendido.", "Marisol Chávez"],
  ["Zona de despacho", "Pedidos listos para entrega y mostrador.", "Diego Terceros"],
] as const;

const PAYMENT_METHODS: PaymentMethod[] = ["efectivo", "tarjeta", "qr", "credito"];

export function buildSeedDb(): InMemoryDb {
  const random = createRandom(20261209);

  const products: Product[] = PRODUCT_SEEDS.map((seed, index) => ({
    id: `p_${pad(index + 1)}`,
    nombre: seed.nombre,
    descripcion: seed.descripcion,
    sku: seed.sku,
    categoria: seed.categoria,
    stockActual: seed.stockActual,
    stockMinimo: seed.stockMinimo,
    precioVenta: seed.precioVenta,
    costoUnitario: seed.costoUnitario,
    proveedorId: `s_${pad((index % SUPPLIERS.length) + 1)}`,
    clasificacionAbc: seed.clasificacionAbc,
    puntoReorden: seed.stockMinimo * 2,
    eoq: Math.max(10, Math.round(seed.stockMinimo * 2.5)),
    ubicacion: seed.ubicacion,
    unidadMedida: seed.unidadMedida ?? "unidad",
    activo: true,
    actualizadoEn: iso(daysAgo(random.int(0, 12), 10)),
  }));

  const customers: Customer[] = CUSTOMERS.map(([nombre, telefono, email, direccion], index) => ({
    id: `c_${pad(index + 1)}`,
    nombre,
    telefono,
    email,
    direccion,
    activo: true,
    creadoEn: iso(daysAgo(random.int(30, 300), 9)),
  }));

  const suppliers: Supplier[] = SUPPLIERS.map(
    ([nombre, contacto, telefono, email, direccion, leadTimeDias], index) => ({
      id: `s_${pad(index + 1)}`,
      nombre,
      contacto,
      telefono,
      email,
      direccion,
      leadTimeDias,
      activo: true,
    }),
  );

  const users: User[] = USER_SEEDS.map(([nombre, email, rol, activo], index) => ({
    id: `u_${pad(index + 1)}`,
    nombre,
    email,
    rol,
    activo,
    creadoEn: iso(daysAgo(random.int(200, 600), 9)),
  }));

  const sellerIds = users.filter((user) => user.rol === "ventas" || user.rol === "administrador").map((user) => user.id);

  const sales: Sale[] = [];
  let saleCounter = 0;

  for (let day = 94; day >= 0; day -= 1) {
    const weekday = daysAgo(day).getDay();
    const baseOrders = weekday === 0 ? 1 : weekday === 6 ? 3 : 4;
    const orders = random.int(baseOrders, baseOrders + 3);

    for (let order = 0; order < orders; order += 1) {
      saleCounter += 1;
      const customer = random.pick(customers);
      const sellerId = random.pick(sellerIds);
      const seller = users.find((user) => user.id === sellerId)!;
      const itemCount = random.weighted([
        { value: 1, weight: 45 },
        { value: 2, weight: 30 },
        { value: 3, weight: 18 },
        { value: 4, weight: 7 },
      ]);

      const used = new Set<string>();
      const items = [];
      for (let index = 0; index < itemCount; index += 1) {
        let product = random.pick(products);
        let guard = 0;
        while (used.has(product.id) && guard < 8) {
          product = random.pick(products);
          guard += 1;
        }
        if (used.has(product.id)) continue;
        used.add(product.id);

        const cantidad = product.precioVenta > 500 ? random.int(1, 2) : random.int(1, 4);
        items.push({
          productoId: product.id,
          nombre: product.nombre,
          sku: product.sku,
          cantidad,
          precioUnitario: product.precioVenta,
          subtotal: Number((product.precioVenta * cantidad).toFixed(2)),
        });
      }

      if (items.length === 0) continue;

      const total = Number(items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));
      const fecha = daysAgo(day, random.int(9, 19), random.pick([0, 10, 15, 30, 45]));

      sales.push({
        id: `v_${pad(saleCounter, 4)}`,
        folio: `V-${pad(saleCounter, 4)}`,
        clienteId: customer.id,
        clienteNombre: customer.nombre,
        usuarioId: seller.id,
        usuarioNombre: seller.nombre,
        fecha: iso(fecha),
        metodoPago: random.weighted([
          { value: "efectivo" as PaymentMethod, weight: 45 },
          { value: "qr" as PaymentMethod, weight: 25 },
          { value: "tarjeta" as PaymentMethod, weight: 20 },
          { value: "credito" as PaymentMethod, weight: 10 },
        ]),
        total,
        items,
      });
    }
  }

  sustainSalesConsistency(sales, PAYMENT_METHODS);

  const purchaseStatuses: PurchaseStatus[] = [
    "borrador",
    "enviada",
    "en_transito",
    "recibida",
    "recibida",
    "recibida",
    "cancelada",
    "enviada",
    "en_transito",
    "recibida",
    "borrador",
    "recibida",
  ];

  const purchases: Purchase[] = purchaseStatuses.map((estado, index) => {
    const supplier = suppliers[index % suppliers.length]!;
    const itemCount = random.int(1, 3);
    const used = new Set<string>();
    const items = [];

    for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
      let product = random.pick(products);
      let guard = 0;
      while (used.has(product.id) && guard < 6) {
        product = random.pick(products);
        guard += 1;
      }
      if (used.has(product.id)) continue;
      used.add(product.id);

      const cantidad = random.int(4, 24);
      items.push({
        productoId: product.id,
        nombre: product.nombre,
        sku: product.sku,
        cantidad,
        costoUnitario: product.costoUnitario,
        recibido: estado === "recibida" ? cantidad : 0,
      });
    }

    const total = Number(
      items.reduce((sum, item) => sum + item.costoUnitario * item.cantidad, 0).toFixed(2),
    );

    return {
      id: `oc_${pad(index + 1)}`,
      folio: `OC-${pad(index + 1, 4)}`,
      proveedorId: supplier.id,
      proveedorNombre: supplier.nombre,
      estado,
      fecha: iso(daysAgo(random.int(1, 40), random.int(9, 17))),
      entregaEstimada: daysAhead(random.int(-5, 14)),
      notas: index % 3 === 0 ? "Reposición de stock mínimo." : "",
      total,
      items,
    };
  });

  const areas: Area[] = AREAS.map(([nombre, descripcion, responsable], index) => ({
    id: `a_${pad(index + 1)}`,
    nombre,
    descripcion,
    responsable,
  }));

  const auditRecords: AuditRecord[] = Array.from({ length: 18 }, (_, index) => {
    const area = areas[index % areas.length]!;
    const auditor = users[random.int(0, 2)]!;
    return {
      id: `ar_${pad(index + 1)}`,
      areaId: area.id,
      areaNombre: area.nombre,
      fecha: iso(daysAgo(random.int(0, 70), random.int(8, 17))),
      puntaje: random.int(62, 98),
      observaciones: random.pick([
        "Pasillos despejados y señalización completa.",
        "Falta rotular dos estantes de filtros.",
        "Se detectó polvo acumulado en la parte superior de estanterías.",
        "Herramientas de conteo fuera de su lugar al cierre.",
        "Buen orden general; pendiente actualizar el tablero 5S.",
      ]),
      evidenciaNombre: random.chance(0.35) ? `evidencia-${area.id}-${index + 1}.jpg` : null,
      usuarioId: auditor.id,
      usuarioNombre: auditor.nombre,
    };
  });

  const countTasks: CountTask[] = Array.from({ length: 14 }, (_, index) => {
    const product = products[index % products.length]!;
    const area = areas[index % areas.length]!;
    const estado = random.weighted([
      { value: "pendiente" as const, weight: 40 },
      { value: "en_proceso" as const, weight: 20 },
      { value: "completado" as const, weight: 40 },
    ]);
    return {
      id: `ct_${pad(index + 1)}`,
      productoId: product.id,
      productoNombre: product.nombre,
      sku: product.sku,
      areaId: area.id,
      areaNombre: area.nombre,
      stockSistema: product.stockActual,
      stockContado:
        estado === "completado"
          ? Math.max(0, product.stockActual + random.int(-2, 2))
          : null,
      estado,
    };
  });

  const lots: LotRecord[] = [
    { id: "l_001", productoId: "p_009", lote: "L-ATF-2401", cantidad: 6, venceEn: daysAhead(18) },
    { id: "l_002", productoId: "p_007", lote: "L-5W30-2402", cantidad: 8, venceEn: daysAhead(26) },
    { id: "l_003", productoId: "p_006", lote: "L-DOT4-2403", cantidad: 12, venceEn: daysAhead(64) },
    { id: "l_004", productoId: "p_008", lote: "L-10W40-2404", cantidad: 5, venceEn: daysAhead(88) },
    { id: "l_005", productoId: "p_010", lote: "L-GRASA-2405", cantidad: 3, venceEn: daysAhead(140) },
  ];

  const movements: Movement[] = Array.from({ length: 36 }, (_, index) => {
    const product = products[random.int(0, products.length - 1)]!;
    const tipo = random.weighted([
      { value: "entrada" as const, weight: 30 },
      { value: "salida" as const, weight: 45 },
      { value: "ajuste" as const, weight: 15 },
      { value: "recepcion" as const, weight: 10 },
    ]);
    const cantidad = tipo === "salida" ? -random.int(1, 5) : random.int(1, 12);
    return {
      id: `m_${pad(index + 1)}`,
      productoId: product.id,
      productoNombre: product.nombre,
      tipo,
      cantidad,
      stockResultante: Math.max(0, product.stockActual + cantidad),
      motivo:
        tipo === "recepcion"
          ? "Recepción de orden de compra"
          : tipo === "ajuste"
            ? "Ajuste por conteo cíclico"
            : tipo === "entrada"
              ? "Carga de proveedor"
              : "Venta en mostrador",
      fecha: iso(daysAgo(random.int(0, 25), random.int(8, 18))),
      usuarioId: users[random.int(0, 2)]!.id,
    };
  });

  return {
    products,
    customers,
    suppliers,
    users,
    sales,
    purchases,
    areas,
    auditRecords,
    countTasks,
    movements,
    lots,
  };
}

/** Garantiza que exista al menos una venta para cada método de pago listado. */
function sustainSalesConsistency(sales: Sale[], methods: PaymentMethod[]): void {
  methods.forEach((method, index) => {
    if (sales.some((sale) => sale.metodoPago === method)) return;
    const template = sales[index % sales.length];
    if (template) template.metodoPago = method;
  });
}
