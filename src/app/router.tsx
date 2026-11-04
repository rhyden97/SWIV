import * as React from "react";
import { createBrowserRouter, Navigate } from "react-router";

import { AppLayout } from "@/app/app-layout";
import { GuestOnly, RequireAuth } from "@/app/guards";
import { NotFound, RouteError } from "@/app/route-error";

const LoginPage = React.lazy(() => import("@/features/auth/login-page"));
const DashboardPage = React.lazy(() => import("@/features/dashboard/page"));
const InventoryPage = React.lazy(() => import("@/features/inventory/page"));
const SalesPage = React.lazy(() => import("@/features/sales/page"));
const PosPage = React.lazy(() => import("@/features/sales/pos-page"));
const PurchasesPage = React.lazy(() => import("@/features/purchasing/page"));
const NewPurchasePage = React.lazy(() => import("@/features/purchasing/new-page"));
const ReceptionPage = React.lazy(() => import("@/features/purchasing/reception-page"));
const AuditPage = React.lazy(() => import("@/features/audit/page"));
const ReportsPage = React.lazy(() => import("@/features/reports/page"));
const ForecastPage = React.lazy(() => import("@/features/forecast/page"));
const CustomersPage = React.lazy(() => import("@/features/customers/page"));
const SuppliersPage = React.lazy(() => import("@/features/suppliers/page"));
const UsersPage = React.lazy(() => import("@/features/users/page"));
const AccessDeniedPage = React.lazy(() => import("@/features/auth/access-denied-page"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
    errorElement: <RouteError />,
  },
  {
    path: "/login",
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    ),
    errorElement: <RouteError />,
  },
  {
    path: "/dashboard",
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "inventario", element: <InventoryPage /> },
      { path: "ventas", element: <SalesPage /> },
      { path: "ventas/nueva", element: <PosPage /> },
      { path: "compras", element: <PurchasesPage /> },
      { path: "compras/nueva", element: <NewPurchasePage /> },
      { path: "compras/recepcion", element: <ReceptionPage /> },
      { path: "auditoria", element: <AuditPage /> },
      { path: "reportes", element: <ReportsPage /> },
      { path: "pronosticos", element: <ForecastPage /> },
      { path: "clientes", element: <CustomersPage /> },
      { path: "proveedores", element: <SuppliersPage /> },
      { path: "usuarios", element: <UsersPage /> },
      { path: "acceso-denegado", element: <AccessDeniedPage /> },
    ],
  },
  { path: "*", element: <NotFound />, errorElement: <RouteError /> },
]);
