-- SWGVI v2 · esquema D1
-- Basado en las 18 tablas de la v1, normalizado y sin RLS (el Worker autoriza).
PRAGMA foreign_keys = ON;

CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  rol TEXT NOT NULL CHECK (rol IN ('administrador', 'almacen', 'ventas', 'visitante')),
  activo INTEGER NOT NULL DEFAULT 1,
  creado_en TEXT NOT NULL
);

CREATE TABLE proveedores (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  contacto TEXT NOT NULL DEFAULT '',
  telefono TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  direccion TEXT NOT NULL DEFAULT '',
  lead_time_dias INTEGER NOT NULL DEFAULT 7,
  activo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE clientes (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  telefono TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  direccion TEXT NOT NULL DEFAULT '',
  activo INTEGER NOT NULL DEFAULT 1,
  creado_en TEXT NOT NULL
);

CREATE TABLE productos (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  sku TEXT NOT NULL UNIQUE,
  categoria TEXT NOT NULL,
  stock_actual INTEGER NOT NULL DEFAULT 0 CHECK (stock_actual >= 0),
  stock_minimo INTEGER NOT NULL DEFAULT 0,
  precio_venta REAL NOT NULL CHECK (precio_venta >= 0),
  costo_unitario REAL NOT NULL CHECK (costo_unitario >= 0),
  proveedor_id TEXT REFERENCES proveedores(id),
  clasificacion_abc TEXT NOT NULL DEFAULT 'C' CHECK (clasificacion_abc IN ('A', 'B', 'C')),
  punto_reorden INTEGER NOT NULL DEFAULT 0,
  eoq INTEGER NOT NULL DEFAULT 0,
  ubicacion TEXT NOT NULL DEFAULT '',
  unidad_medida TEXT NOT NULL DEFAULT 'unidad',
  activo INTEGER NOT NULL DEFAULT 1,
  actualizado_en TEXT NOT NULL
);

CREATE TABLE ventas (
  id TEXT PRIMARY KEY,
  folio TEXT NOT NULL UNIQUE,
  cliente_id TEXT NOT NULL REFERENCES clientes(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  metodo_pago TEXT NOT NULL CHECK (metodo_pago IN ('efectivo', 'tarjeta', 'qr', 'credito')),
  total REAL NOT NULL CHECK (total >= 0)
);

CREATE TABLE venta_items (
  id TEXT PRIMARY KEY,
  venta_id TEXT NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  nombre TEXT NOT NULL,
  sku TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario REAL NOT NULL,
  subtotal REAL NOT NULL
);

CREATE TABLE ordenes_compra (
  id TEXT PRIMARY KEY,
  folio TEXT NOT NULL UNIQUE,
  proveedor_id TEXT NOT NULL REFERENCES proveedores(id),
  estado TEXT NOT NULL CHECK (estado IN ('borrador', 'enviada', 'en_transito', 'recibida', 'cancelada')),
  fecha TEXT NOT NULL,
  entrega_estimada TEXT NOT NULL,
  notas TEXT NOT NULL DEFAULT '',
  total REAL NOT NULL DEFAULT 0
);

CREATE TABLE orden_compra_items (
  id TEXT PRIMARY KEY,
  orden_id TEXT NOT NULL REFERENCES ordenes_compra(id) ON DELETE CASCADE,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  costo_unitario REAL NOT NULL,
  recibido INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE movimientos_inventario (
  id TEXT PRIMARY KEY,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'salida', 'ajuste', 'recepcion')),
  cantidad INTEGER NOT NULL,
  stock_resultante INTEGER NOT NULL,
  motivo TEXT NOT NULL,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL
);

CREATE TABLE areas_almacen (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  responsable TEXT NOT NULL DEFAULT ''
);

CREATE TABLE registros_5s (
  id TEXT PRIMARY KEY,
  area_id TEXT NOT NULL REFERENCES areas_almacen(id),
  puntaje INTEGER NOT NULL CHECK (puntaje BETWEEN 0 AND 100),
  observaciones TEXT NOT NULL DEFAULT '',
  evidencia_key TEXT,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL
);

CREATE TABLE tareas_conteo (
  id TEXT PRIMARY KEY,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  area_id TEXT NOT NULL REFERENCES areas_almacen(id),
  stock_sistema INTEGER NOT NULL,
  stock_contado INTEGER,
  estado TEXT NOT NULL CHECK (estado IN ('pendiente', 'en_proceso', 'completado'))
);

CREATE TABLE lotes_producto (
  id TEXT PRIMARY KEY,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  lote TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad >= 0),
  vence_en TEXT NOT NULL
);

CREATE INDEX idx_productos_categoria ON productos(categoria);
CREATE INDEX idx_productos_stock ON productos(stock_actual, punto_reorden);
CREATE INDEX idx_ventas_fecha ON ventas(fecha);
CREATE INDEX idx_venta_items_producto ON venta_items(producto_id);
CREATE INDEX idx_ordenes_estado ON ordenes_compra(estado);
CREATE INDEX idx_movimientos_producto ON movimientos_inventario(producto_id, fecha);
CREATE INDEX idx_registros_area ON registros_5s(area_id, fecha);
