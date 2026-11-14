# SWGVI · Ventas e inventario

Sistema de gestión para una ferretería: punto de venta, inventario con punto de reorden, compras con recepción, auditoría 5S y reportes.

Esta es la v2: una SPA de portafolio que reescribe la v1 (Next.js + Supabase) como React + Vite + TypeScript.

La página actual es solo una demo con datos de ejemplo.

![Panel operativo](docs/screenshots/panel.png)


## Stack

- **React 19** + **Vite 8** + **TypeScript** (strict) + **Tailwind CSS v4**.
- **React Router 8** para rutas y guards; **TanStack Query** para estado de servidor.
- **Zod 4** como contrato compartido entre formularios y handlers.
- **MSW 2** genera los datos de la demo en el navegador.
- **Recharts** para series; **jsPDF** para comprobantes y reportes.

> TypeScript se fija en 6.x porque `typescript-eslint` todavía no soporta la API de TS 7. El typecheck se ejecuta con `tsc --noEmit` en modo estricto.

## Arquitectura

```text
src/
├── app/            # router, providers, layout, guards, navegación
├── components/
│   ├── ui/         # primitivas de interfaz
│   ├── blocks/     # DataTable, PageHeader, dialogs
│   └── app/        # piezas propias sin router ni query
├── features/
│   ├── auth/ dashboard/ inventory/ sales/ purchasing/
│   ├── audit/ reports/ forecast/ customers/ suppliers/ users/
│   └── demo/       # panel de estados y roles
├── lib/
│   ├── contracts/  # Zod por entidad (fuente de verdad)
│   ├── api/        # cliente interno + errores normalizados
│   ├── auth/       # sesión de la demo
│   ├── query/      # QueryClient y claves
│   └── permissions.ts
├── mocks/          # datos en memoria, seed determinista, handlers
└── styles/         # tokens y preset swgvi
```

### Flujo de una venta

1. El POS junta líneas en memoria; no toca stock al agregar.
2. La operación de venta valida las líneas y verifica stock.
3. El handler descuenta stock, escribe un movimiento con el folio y confirma la venta.
4. Si falta stock, responde con un conflicto y el carrito lo muestra como alerta.

### Flujo de una compra

`borrador → enviada → en tránsito → recibida`. La recepción puede ser parcial: sube stock por lo recibido, actualiza costo unitario y solo cierra la orden cuando todas las líneas están completas.

## Roles y permisos

La sesión es local (selector de rol, sin contraseña). Los handlers de la demo vuelven a validar el rol en cada operación; los guards del cliente son solo UX.

| Rol | Puede |
|---|---|
| Administración | Todo: catálogo, compras, ventas, auditoría, reportes, usuarios |
| Almacén | Inventario, compras, recepción, conteo y auditoría 5S |
| Ventas | Punto de venta, clientes y consulta de catálogo |
| Visitante | Solo lectura de indicadores, inventario y reportes |

Demo del RBAC: pulsa **Panel demo → Error de API** o **Listas vacías** para ver los estados; cambia de rol para ver la navegación recortada y los 403.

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

## Lo que es real y lo que no

- **Real:** componentes, contratos, RBAC de la demo, transacciones de stock, reportes, PDF, tests y build.
- **Simulado:** persistencia en memoria, sesión por rol y archivos.
- **Fuera de alcance:** multiusuario concurrente, auditoría inmutable y correo transaccional.

## Licencia

MIT. Consulta [`LICENSE`](LICENSE).
