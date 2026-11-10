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
  { nombre: "Taladro percutor 650 W", sku: "HER-TAL-650", categoria: "herramientas", stockActual: 6, stockMinimo: 3, precioVenta: 620, costoUnitario: 410, ubicacion: "A-01", clasificacionAbc: "A", descripcion: "Mandril de 13 mm, velocidad variable y percusión." },
  { nombre: "Juego de llaves combinadas 12 pzas", sku: "HER-LLA-12", categoria: "herramientas", stockActual: 9, stockMinimo: 4, precioVenta: 340, costoUnitario: 210, ubicacion: "A-02", clasificacionAbc: "A", descripcion: "Acero cromo-vanadio, medidas de 8 a 19 mm.", unidadMedida: "juego" },
  { nombre: "Martillo carpintero 16 oz", sku: "HER-MAR-16", categoria: "herramientas", stockActual: 14, stockMinimo: 6, precioVenta: 85, costoUnitario: 48, ubicacion: "A-03", clasificacionAbc: "B", descripcion: "Mango de fibra de vidrio, cabeza forjada." },
  { nombre: "Juego de destornilladores 6 pzas", sku: "HER-DES-06", categoria: "herramientas", stockActual: 11, stockMinimo: 6, precioVenta: 120, costoUnitario: 68, ubicacion: "A-04", clasificacionAbc: "B", descripcion: "Puntas plana y Phillips, mango bimaterial.", unidadMedida: "juego" },
  { nombre: "Sierra circular 1400 W", sku: "HER-SIE-1400", categoria: "herramientas", stockActual: 2, stockMinimo: 2, precioVenta: 980, costoUnitario: 690, ubicacion: "A-05", clasificacionAbc: "B", descripcion: "Disco de 185 mm, guía paralela y bolsa de polvo." },
  { nombre: "Cable THHN 12 AWG 100 m", sku: "ELE-CAB-12", categoria: "electricidad", stockActual: 8, stockMinimo: 4, precioVenta: 480, costoUnitario: 330, ubicacion: "B-01", clasificacionAbc: "A", descripcion: "Conductor de cobre, aislamiento PVC 600 V.", unidadMedida: "rollo" },
  { nombre: "Interruptor simple 10 A", sku: "ELE-INT-10", categoria: "electricidad", stockActual: 30, stockMinimo: 12, precioVenta: 18, costoUnitario: 9, ubicacion: "B-02", clasificacionAbc: "C", descripcion: "Embutir, línea blanca, tornillos incluidos." },
  { nombre: "Tomacorriente doble 10 A", sku: "ELE-TOM-10", categoria: "electricidad", stockActual: 0, stockMinimo: 10, precioVenta: 24, costoUnitario: 12, ubicacion: "B-03", clasificacionAbc: "C", descripcion: "Doble polo, compatible con enchufe plano." },
  { nombre: "Foco LED 9 W E27", sku: "ELE-LED-09", categoria: "electricidad", stockActual: 40, stockMinimo: 15, precioVenta: 22, costoUnitario: 11, ubicacion: "B-04", clasificacionAbc: "C", descripcion: "Luz fría 6500 K, 806 lúmenes." },
  { nombre: "Cinta aislante 19 mm", sku: "ELE-CIN-19", categoria: "electricidad", stockActual: 25, stockMinimo: 10, precioVenta: 8, costoUnitario: 4, ubicacion: "B-05", clasificacionAbc: "C", descripcion: "PVC, 10 m, resistente a humedad." },
  { nombre: "Breaker 2P 20 A", sku: "ELE-BRK-20", categoria: "electricidad", stockActual: 4, stockMinimo: 3, precioVenta: 95, costoUnitario: 58, ubicacion: "B-06", clasificacionAbc: "B", descripcion: "Riel DIN, curva C, 2 polos." },
  { nombre: "Tubo PVC 1/2\" x 3 m", sku: "PLO-TUB-12", categoria: "plomeria", stockActual: 20, stockMinimo: 10, precioVenta: 32, costoUnitario: 18, ubicacion: "C-01", clasificacionAbc: "B", descripcion: "Presión 10, para agua fría." },
  { nombre: "Codo PVC 90° 1/2\"", sku: "PLO-COD-12", categoria: "plomeria", stockActual: 35, stockMinimo: 15, precioVenta: 6, costoUnitario: 3, ubicacion: "C-02", clasificacionAbc: "C", descripcion: "Cemento-soldadura, rosca lisa." },
  { nombre: "Llave de paso 1/2\"", sku: "PLO-LLA-12", categoria: "plomeria", stockActual: 9, stockMinimo: 5, precioVenta: 48, costoUnitario: 27, ubicacion: "C-03", clasificacionAbc: "C", descripcion: "Esfera de bronce, palanca." },
  { nombre: "Silicona sanitaria 300 ml", sku: "PLO-SIL-300", categoria: "plomeria", stockActual: 12, stockMinimo: 6, precioVenta: 38, costoUnitario: 21, ubicacion: "C-04", clasificacionAbc: "C", descripcion: "Antihongos, secado rápido." },
  { nombre: "Cinta de teflón 12 mm", sku: "PLO-TEF-12", categoria: "plomeria", stockActual: 40, stockMinimo: 15, precioVenta: 5, costoUnitario: 2, ubicacion: "C-05", clasificacionAbc: "C", descripcion: "Rollo de 10 m para uniones roscadas." },
  { nombre: "Látex interior blanco 4 L", sku: "PIN-LAT-4L", categoria: "pintura", stockActual: 14, stockMinimo: 6, precioVenta: 210, costoUnitario: 135, ubicacion: "D-01", clasificacionAbc: "A", descripcion: "Acrílico lavable, rendimiento 40 m²." },
  { nombre: "Esmalte sintético 1 L", sku: "PIN-ESM-1L", categoria: "pintura", stockActual: 10, stockMinimo: 5, precioVenta: 78, costoUnitario: 44, ubicacion: "D-02", clasificacionAbc: "B", descripcion: "Acabado brillante para metal y madera." },
  { nombre: "Brocha 3 pulgadas", sku: "PIN-BRO-03", categoria: "pintura", stockActual: 18, stockMinimo: 8, precioVenta: 24, costoUnitario: 12, ubicacion: "D-03", clasificacionAbc: "C", descripcion: "Cerda sintética, mango de madera." },
  { nombre: "Rodillo 9 pulgadas", sku: "PIN-ROD-09", categoria: "pintura", stockActual: 8, stockMinimo: 6, precioVenta: 35, costoUnitario: 19, ubicacion: "D-04", clasificacionAbc: "C", descripcion: "Felpa antigota con marco metálico." },
  { nombre: "Thinner 1 L", sku: "PIN-THI-1L", categoria: "pintura", stockActual: 0, stockMinimo: 6, precioVenta: 28, costoUnitario: 15, ubicacion: "D-05", clasificacionAbc: "C", descripcion: "Diluyente para esmalte y laca.", unidadMedida: "litro" },
  { nombre: "Clavos 2 pulgadas 1 kg", sku: "FIJ-CLA-2", categoria: "fijaciones", stockActual: 25, stockMinimo: 10, precioVenta: 18, costoUnitario: 9, ubicacion: "E-01", clasificacionAbc: "C", descripcion: "Acero galvanizado, cabeza plana.", unidadMedida: "kg" },
  { nombre: "Tornillos autorroscantes 1\" x100", sku: "FIJ-TOR-100", categoria: "fijaciones", stockActual: 16, stockMinimo: 8, precioVenta: 22, costoUnitario: 11, ubicacion: "E-02", clasificacionAbc: "C", descripcion: "Cabeza hexagonal, punta broca.", unidadMedida: "caja" },
  { nombre: "Tarugos 8 mm x50", sku: "FIJ-TAR-050", categoria: "fijaciones", stockActual: 12, stockMinimo: 6, precioVenta: 14, costoUnitario: 7, ubicacion: "E-03", clasificacionAbc: "C", descripcion: "Nylon, con tornillo incluido.", unidadMedida: "caja" },
  { nombre: "Bisagra 3 pulgadas", sku: "FIJ-BIS-03", categoria: "fijaciones", stockActual: 30, stockMinimo: 12, precioVenta: 12, costoUnitario: 6, ubicacion: "E-04", clasificacionAbc: "C", descripcion: "Acero zincado, par con tornillos.", unidadMedida: "par" },
  { nombre: "Candado 40 mm", sku: "FIJ-CAN-40", categoria: "fijaciones", stockActual: 7, stockMinimo: 4, precioVenta: 65, costoUnitario: 38, ubicacion: "E-05", clasificacionAbc: "B", descripcion: "Arco de acero, 3 llaves." },
  { nombre: "Cemento Portland 50 kg", sku: "CON-CEM-50", categoria: "construccion", stockActual: 6, stockMinimo: 4, precioVenta: 58, costoUnitario: 46, ubicacion: "F-01", clasificacionAbc: "A", descripcion: "IP-30, uso estructural general.", unidadMedida: "bolsa" },
  { nombre: "Yeso de construcción 25 kg", sku: "CON-YES-25", categoria: "construccion", stockActual: 4, stockMinimo: 3, precioVenta: 32, costoUnitario: 20, ubicacion: "F-02", clasificacionAbc: "B", descripcion: "Yeso cerámico de fraguado rápido.", unidadMedida: "bolsa" },
  { nombre: "Manguera de jardín 15 m", sku: "JAR-MAN-15", categoria: "jardin", stockActual: 5, stockMinimo: 3, precioVenta: 95, costoUnitario: 55, ubicacion: "G-01", clasificacionAbc: "C", descripcion: "PVC reforzado, 1/2\", con conectores.", unidadMedida: "rollo" },
  { nombre: "Semilla de césped 1 kg", sku: "JAR-SEM-1", categoria: "jardin", stockActual: 3, stockMinimo: 3, precioVenta: 42, costoUnitario: 24, ubicacion: "G-02", clasificacionAbc: "C", descripcion: "Mezcla resistente al clima de altura.", unidadMedida: "bolsa" },
];

const CUSTOMERS = [
  ["Constructora Illimani", "777-10234", "compras@constructoraillimani.bo", "Av. Buenos Aires 214, La Paz"],
  ["Taller San Miguel", "712-44512", "taller.sanmiguel@correo.bo", "Zona El Alto, calle 6 N° 44"],
  ["María Quispe", "765-88301", "", "Villa Fátima, pasaje 3"],
  ["Jorge Fernández", "701-22994", "jorge.fernandez@correo.bo", "Sopocachi, Av. 6 de Agosto 1220"],
  ["Cooperativa El Progreso", "734-11009", "administracion@elprogreso.bo", "Av. Petrolera, km 3"],
  ["Lucía Mamani", "789-55123", "", "Zona Sur, calle 30"],
  ["Distribuidora El Tornillo", "722-66410", "ventas@eltornillo.bo", "Mercado Uyustus, pasillo 12"],
  ["Carlos Rojas", "744-90877", "carlos.rojas@correo.bo", "Alto Obrajes, calle 20"],
  ["Condominio Los Álamos", "776-33021", "administracion@losalamos.bo", "Calacoto, calle 15"],
  ["Ana Belén Ortiz", "799-11245", "", "Miraflores, calle Tarapacá 88"],
] as const;

const SUPPLIERS = [
  ["Distribuidora El Constructor", "Patricia Céspedes", "712-88990", "compras@elconstructor.bo", "Parque Industrial, Oruro", 12],
  ["Ferretería Central", "Nelson Arce", "734-55210", "ventas@ferreteriacentral.bo", "Av. Villazón, La Paz", 5],
  ["Importadora Andina SRL", "Silvia Torrez", "705-44123", "pedidos@andinaparts.bo", "El Alto, km 7", 3],
  ["Cementos del Altiplano", "Ruth Aguilar", "753-99004", "pedidos@cementosaltiplano.bo", "Viacha, carretera km 4", 9],
  ["Pinturas Andinas", "Mauricio Loza", "722-11664", "mauricio.loza@pinturasandinas.bo", "Av. Arce 2360", 7],
  ["Electro Sur", "Kenji Nakamura", "789-77001", "contacto@electrosur.bo", "Calle Japón 14, Santa Cruz", 15],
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
  ["Estantería A", "Herramientas eléctricas y productos de alto valor.", "Hernán Córdova"],
  ["Estantería B", "Electricidad, plomería y fijaciones.", "Marisol Chávez"],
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
        "Falta rotular dos estantes de fijaciones.",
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
    { id: "l_001", productoId: "p_017", lote: "L-LATEX-2401", cantidad: 6, venceEn: daysAhead(18) },
    { id: "l_002", productoId: "p_018", lote: "L-ESMALTE-2402", cantidad: 8, venceEn: daysAhead(26) },
    { id: "l_003", productoId: "p_021", lote: "L-THINNER-2403", cantidad: 12, venceEn: daysAhead(64) },
    { id: "l_004", productoId: "p_015", lote: "L-SILICONA-2404", cantidad: 5, venceEn: daysAhead(88) },
    { id: "l_005", productoId: "p_030", lote: "L-CESPED-2405", cantidad: 3, venceEn: daysAhead(140) },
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
