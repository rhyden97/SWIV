import type { Role } from "@/lib/contracts";

export interface AccessRule {
  roles: Role[];
}

/** Matriz de acceso a rutas. El mock API valida los mismos roles. */
export const ROUTE_ACCESS: Record<string, Role[]> = {
  "/dashboard": ["administrador", "almacen", "ventas", "visitante"],
  "/dashboard/inventario": ["administrador", "almacen", "ventas", "visitante"],
  "/dashboard/ventas": ["administrador", "ventas", "visitante"],
  "/dashboard/ventas/nueva": ["administrador", "ventas"],
  "/dashboard/compras": ["administrador", "almacen", "visitante"],
  "/dashboard/compras/nueva": ["administrador", "almacen"],
  "/dashboard/compras/recepcion": ["administrador", "almacen"],
  "/dashboard/auditoria": ["administrador", "almacen", "visitante"],
  "/dashboard/reportes": ["administrador", "visitante"],
  "/dashboard/pronosticos": ["administrador", "visitante"],
  "/dashboard/clientes": ["administrador", "ventas", "visitante"],
  "/dashboard/proveedores": ["administrador", "almacen", "visitante"],
  "/dashboard/usuarios": ["administrador"],
};

export function canAccess(pathname: string, role: Role | null): boolean {
  if (!role) return false;
  if (!pathname.startsWith("/dashboard")) return true;

  const match = Object.keys(ROUTE_ACCESS)
    .filter((route) => pathname === route || pathname.startsWith(`${route}/`))
    .sort((a, b) => b.length - a.length)[0];

  if (!match) return true;
  return ROUTE_ACCESS[match]?.includes(role) ?? false;
}

export function canWrite(role: Role | null, module: "inventario" | "ventas" | "compras" | "auditoria" | "usuarios" | "catalogos"): boolean {
  if (!role || role === "visitante") return false;
  if (role === "administrador") return true;

  switch (module) {
    case "inventario":
    case "compras":
    case "auditoria":
      return role === "almacen";
    case "ventas":
    case "catalogos":
      return role === "ventas";
    case "usuarios":
      return false;
  }
}
