import type { Role } from "@/lib/contracts";
import { canAccess } from "@/lib/permissions";

export interface NavLink {
  id: string;
  label: string;
  href: string;
}

export interface NavSection {
  id: string;
  label: string;
  links: NavLink[];
}

const SECTIONS: NavSection[] = [
  {
    id: "operacion",
    label: "Operación",
    links: [
      { id: "panel", label: "Panel", href: "/dashboard" },
      { id: "pos", label: "Punto de venta", href: "/dashboard/ventas/nueva" },
      { id: "ventas", label: "Ventas", href: "/dashboard/ventas" },
      { id: "inventario", label: "Inventario", href: "/dashboard/inventario" },
    ],
  },
  {
    id: "abastecimiento",
    label: "Abastecimiento",
    links: [
      { id: "compras", label: "Compras", href: "/dashboard/compras" },
      { id: "recepcion", label: "Recepción", href: "/dashboard/compras/recepcion" },
      { id: "proveedores", label: "Proveedores", href: "/dashboard/proveedores" },
    ],
  },
  {
    id: "calidad",
    label: "Calidad y análisis",
    links: [
      { id: "auditoria", label: "Auditoría 5S", href: "/dashboard/auditoria" },
      { id: "reportes", label: "Reportes", href: "/dashboard/reportes" },
      { id: "pronosticos", label: "Pronósticos", href: "/dashboard/pronosticos" },
    ],
  },
  {
    id: "administracion",
    label: "Administración",
    links: [
      { id: "clientes", label: "Clientes", href: "/dashboard/clientes" },
      { id: "usuarios", label: "Usuarios", href: "/dashboard/usuarios" },
    ],
  },
];

export function navForRole(role: Role | null): NavSection[] {
  return SECTIONS.map((section) => ({
    ...section,
    links: section.links.filter((link) => canAccess(link.href, role)),
  })).filter((section) => section.links.length > 0);
}

export function activeHrefForPath(pathname: string, sections: NavSection[]): string {
  const hrefs = sections.flatMap((section) => section.links.map((link) => link.href));
  const matches = hrefs
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length);
  return matches[0] ?? pathname;
}

export function titleForPath(pathname: string, sections: NavSection[]): string {
  const active = activeHrefForPath(pathname, sections);
  for (const section of sections) {
    const link = section.links.find((entry) => entry.href === active);
    if (link) return link.label;
  }
  return "SWGVI";
}
