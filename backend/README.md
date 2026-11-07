# Backend — Cloudflare Workers + D1 + R2

API real para SWGVI. Implementa el mismo contrato que `src/mocks/handlers.ts`, pero con persistencia en D1, archivos en R2 y JWT firmado. La app funciona en dos modos:

- **Demo (por defecto):** MSW en el navegador. No hace falta backend.
- **API real:** `VITE_DEMO_MODE=false` + `VITE_API_URL=http://127.0.0.1:8787` en la raíz.

## Stack

- **Hono 4** sobre Cloudflare Workers.
- **D1** (SQLite) con SQL preparado; migraciones en `migrations/`.
- **R2** para evidencias 5S, comprobantes y fotos de producto.
- **Zod 4** compartido con el frontend (`../src/lib/contracts`).
- **JWT HS256** con WebCrypto (`src/lib/jwt.ts`).

## Arranque local

```bash
cd backend
pnpm install
pnpm db:migrate:local     # aplica 0001_init.sql + 0002_seed.sql
pnpm dev                  # http://127.0.0.1:8787
```

En otra terminal, la app contra el Worker:

```bash
# raíz del repo
VITE_DEMO_MODE=false VITE_API_URL=http://127.0.0.1:8787 pnpm dev
```

El seed es determinista y sus fechas se calculan con `now` de SQLite, así que la demo no envejece. Se regenera con `pnpm seed`.

> El seed incluye productos, clientes, proveedores, 320 ventas, 12 órdenes, lotes, movimientos, inspecciones 5S y tareas de conteo.

## Endpoints

Todos salvo `POST /api/auth/login` exigen `Authorization: Bearer <token>`. El rol se revalida en cada ruta.

| Método | Ruta | Roles |
|---|---|---|
| POST | `/api/auth/login` | público `{ rol }` → `{ token }` |
| GET | `/api/auth/session` | autenticado |
| POST | `/api/auth/logout` | autenticado |
| GET | `/api/dashboard?days=` | todos |
| GET | `/api/productos` | todos |
| POST · PUT · DELETE | `/api/productos` | admin, almacén |
| GET | `/api/clientes` | todos |
| POST · PUT · DELETE | `/api/clientes` | admin, ventas |
| GET | `/api/proveedores` | todos |
| POST · PUT · DELETE | `/api/proveedores` | admin, almacén |
| GET | `/api/ventas` · `/api/ventas/:id` | todos |
| POST | `/api/ventas` | admin, ventas |
| GET | `/api/ordenes` | todos |
| POST | `/api/ordenes` | admin, almacén |
| PUT | `/api/ordenes/:id` | admin, almacén |
| POST | `/api/ordenes/:id/recibir` | admin, almacén |
| GET | `/api/auditoria` · `/areas` · `/conteos` | todos |
| POST | `/api/auditoria` | admin, almacén |
| PUT | `/api/auditoria/conteos/:id` | admin, almacén |
| GET | `/api/movimientos` | admin, almacén |
| GET | `/api/reportes?desde=&hasta=` | admin, visitante |
| GET | `/api/pronosticos?productoId=` | admin, visitante |
| GET | `/api/usuarios` | admin |
| POST · PUT · DELETE | `/api/usuarios` | admin |
| POST | `/api/upload` | admin, almacén, ventas |
| GET | `/api/files/:key` | autenticado |

## Reglas que se conservan

1. **Validación Zod en el boundary.** Las rutas nunca confían en el cliente.
2. **La venta descuenta stock en un `batch` atómico** y escribe un movimiento con el folio.
3. **La recepción** sube stock por lo recibido, actualiza costo unitario y solo cierra la orden cuando todas las líneas están completas.
4. **El conteo cíclico** ajusta stock con diferencia y motivo, nunca en silencio.
5. **Uploads** con MIME permitido, máximo 5 MB y clave saneada; la descarga exige token.
6. **Errores estructurados** `{ error, code, fieldErrors? }`, sin stack ni mensajes internos.

## Seguridad

- `JWT_SECRET` va como secreto de Wrangler; el fallback solo aplica en desarrollo.
- `CORS_ORIGIN` está limitado al origen del frontend.
- El login de la demo elige un usuario activo por rol; **no hay contraseña**. Para producción: Better Auth/OAuth, hash de credenciales y rotación de tokens.
- D1 no tiene RLS: la autorización vive en el Worker.

## Verificación realizada

```bash
pnpm typecheck
wrangler d1 migrations apply swgvi --local
wrangler dev --local
```

Probado con `curl` y con la app real: login, RBAC (403 con rol ventas en `/usuarios`), venta con descuento de stock, recepción parcial, conteo con ajuste, reporte, pronóstico, upload y descarga protegida.

## Estado

Implementado y ejecutable en local. No desplegado: `database_id` es un marcador y no hay secretos configurados.
