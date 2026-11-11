# SWGVI · Ventas e inventario

Sistema de gestión para una ferretería: punto de venta, inventario con punto de reorden, compras con recepción, auditoría 5S y reportes.

Esta es la **v2**: una SPA de portafolio que reescribe la v1 (Next.js + Supabase) como React + Vite + TypeScript, con una **API simulada explícita** para la demo y un backend real en Cloudflare Workers, D1 y R2.

> **Modo demostración.** Por defecto los datos son sintéticos y los genera MSW en el navegador: no hay backend desplegado ni se envía nada a la red. El repositorio incluye además un Worker funcional (`backend/`) con JWT, D1 y R2 para ejecutar la app contra una API real.

![Panel operativo](docs/screenshots/panel.png)

## Qué resuelve la v2

La v1 era un prototipo funcional con tres defectos graves: sustituía errores por datos de ejemplo sin avisar, no validaba las entradas y concentraba 1.600 líneas en un solo componente. La v2 ataca esos puntos de frente:

| Problema v1 | Decisión v2 |
|---|---|
| `useDemoCollection` y `DEMO_KPIS` ocultaban fallos | MSW es la fuente de datos declarada; la UI muestra `loading`, `empty` y `error` reales, con un panel para forzarlos |
| `PUT` con body arbitrario y `apiError` siempre 500 | Un contrato Zod por entidad valida en formularios **y** en el mock API; errores `{ error, code, fieldErrors }` con 401/403/404/409/422 |
| `product-detail-sheet.jsx` (1.630 líneas) y auditoría (1.179) | Estructura por features, hooks y subcomponentes; ningún archivo de feature supera ~300 líneas |
| 5.551 líneas de Python y 652 KB de `.keras` sin uso | Eliminados; el pronóstico es media móvil + tendencia en TypeScript, testeable |
| 89 `console.*`, cero tests | Logger único, 39 tests (contratos, RBAC, ventas, recepción, reportes) y lint limpio |
| Subida a Storage con `upsert` para visitante | La demo no sube archivos: valida tipo y tamaño en local y documenta el endpoint del Worker |

## Stack

- **React 19** + **Vite 8** + **TypeScript** (strict) + **Tailwind CSS v4**.
- **KannaUI** (registry local): `AppShell`, `DataTable`, `PageHeader`, `ResponsiveDialog`, `FilterBar`, `MasterDetail`, tokens OKLCH.
- **TanStack Query** para estado de servidor; **React Router 8** para rutas y guards.
- **Zod 4** como contrato compartido entre cliente, MSW y el Worker futuro.
- **MSW 2** intercepta `/api/*`; **Recharts** para series; **jsPDF** para comprobantes y reportes.

> TypeScript se fija en 6.x porque `typescript-eslint` todavía no soporta la API de TS 7. El typecheck se ejecuta con `tsc --noEmit` en modo estricto.

## Cómo arrancar

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check      # typecheck + lint + test + build
```

No requiere variables de entorno. `VITE_DEMO_MODE` vale `true` por defecto; con `false` y `VITE_API_URL` apunta al Worker real.

## Roles y permisos

La sesión es local (selector de rol, sin contraseña). **El mock API vuelve a validar el rol en cada petición** con la cabecera `x-demo-role`; los guards del cliente son solo UX.

| Rol | Puede |
|---|---|
| Administración | Todo: catálogo, compras, ventas, auditoría, reportes, usuarios |
| Almacén | Inventario, compras, recepción, conteo y auditoría 5S |
| Ventas | Punto de venta, clientes y consulta de catálogo |
| Visitante | Solo lectura de indicadores, inventario y reportes |

Demo del RBAC: pulsa **Panel demo → Error de API** o **Listas vacías** para ver los estados; cambia de rol para ver la navegación recortada y los 403 del API.

## Arquitectura

```text
src/
├── app/            # router, providers, layout, guards, navegación
├── components/
│   ├── ui/         # KannaUI (copia local)
│   ├── blocks/     # AppShell, DataTable, PageHeader, dialogs
│   └── app/        # piezas propias sin router ni query
├── features/
│   ├── auth/ dashboard/ inventory/ sales/ purchasing/
│   ├── audit/ reports/ forecast/ customers/ suppliers/ users/
│   └── demo/       # panel de estados y roles
├── lib/
│   ├── contracts/  # Zod por entidad (fuente de verdad)
│   ├── api/        # cliente fetch + ApiError
│   ├── auth/       # sesión demo
│   ├── query/      # QueryClient y claves
│   └── permissions.ts
├── mocks/          # MSW: db en memoria, seed determinista, handlers
└── styles/         # tokens KannaUI + preset swgvi
backend/            # Worker real: Hono + D1 + R2 + JWT (ver backend/README.md)
```

### Flujo de una venta

1. El POS junta líneas en memoria; no toca stock al agregar.
2. `POST /api/ventas` valida el body con `saleInputSchema` y verifica stock.
3. El handler descuenta stock, escribe un movimiento con el folio y responde 201.
4. Si falta stock, responde 409 con `code: insufficient_stock`; el carrito lo muestra como alerta.

### Flujo de una compra

`borrador → enviada → en tránsito → recibida`. La recepción puede ser parcial: sube stock por lo recibido, actualiza costo unitario y solo cierra la orden cuando todas las líneas están completas.

## Contrato de API

| Método | Ruta | Notas |
|---|---|---|
| POST | `/api/auth/login` | `{ rol }` → sesión demo |
| GET | `/api/dashboard?days=` | KPIs, serie, alertas, vencimientos |
| GET/POST/PUT/DELETE | `/api/productos` | `productInputSchema` |
| GET/POST/PUT/DELETE | `/api/clientes` · `/api/proveedores` | validación de contacto |
| GET/POST | `/api/ventas` | transacción de stock |
| GET/POST/PUT | `/api/ordenes` | estado y recepción |
| POST | `/api/ordenes/:id/recibir` | recepción total o parcial |
| GET/POST/PUT | `/api/auditoria` · `/api/auditoria/conteos` | 5S y conteo cíclico |
| GET | `/api/reportes?desde=&hasta=` | agregados del periodo |
| GET | `/api/pronosticos` | media móvil + tendencia |

El detalle completo y las reglas que el Worker debe conservar están en [`backend/README.md`](backend/README.md). Los handlers de `src/mocks/handlers.ts` son la referencia ejecutable.

## Capturas

| Acceso | Inventario |
|---|---|
| ![Acceso](docs/screenshots/login.png) | ![Inventario](docs/screenshots/inventario.png) |

| Punto de venta | Compras |
|---|---|
| ![POS](docs/screenshots/punto-de-venta.png) | ![Compras](docs/screenshots/compras.png) |

| Reportes | Pronósticos |
|---|---|
| ![Reportes](docs/screenshots/reportes.png) | ![Pronósticos](docs/screenshots/pronosticos.png) |

| Panel en modo oscuro |
|---|
| ![Panel oscuro](docs/screenshots/panel-oscuro.png) |

| Estado de error | Móvil (390 px) |
|---|---|
| ![Error](docs/screenshots/estado-error.png) | ![Panel móvil](docs/screenshots/movil-panel.png) |

| Navegación móvil |
|---|
| ![Navegación móvil](docs/screenshots/movil-nav.png) |

## Backend real

`backend/` no es un scaffold vacío: implementa el contrato completo.

```bash
cd backend
pnpm install
pnpm db:migrate:local
pnpm dev                      # http://127.0.0.1:8787

# en la raíz, apuntar la app al Worker
VITE_DEMO_MODE=false VITE_API_URL=http://127.0.0.1:8787 pnpm dev
```

Incluye Hono + Zod, JWT HS256 con WebCrypto, D1 con migraciones y seed determinista, R2 con validación de MIME/tamaño, y los flujos de venta, recepción y conteo en `batch` atómicos. Detalle y tabla de endpoints en [`backend/README.md`](backend/README.md).

## Lo que es real y lo que no

- **Real:** componentes, contratos compartidos, RBAC del API, transacciones de stock, reportes, PDF, tests, build y el Worker con D1/R2.
- **Simulado por defecto:** persistencia (MSW en memoria) y sesión de rol en el navegador.
- **Fuera de alcance:** despliegue cloud, multiusuario concurrente, auditoría inmutable y correo transaccional.

## Licencia

MIT. Consulta [`LICENSE`](LICENSE).
