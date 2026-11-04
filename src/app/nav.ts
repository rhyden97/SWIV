import {
  BoxesIcon,
  ChartColumnIcon,
  ClipboardCheckIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ReceiptTextIcon,
  ShoppingCartIcon,
  StoreIcon,
  TrendingUpIcon,
  TruckIcon,
  UserCogIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/contracts";
import { canAccess } from "@/lib/permissions";
import type { NavGroup, NavItem } from "@/components/blocks/app-shell/types";

interface NavEntry {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

interface NavSection {
  id: string;
  label: string;
  items: NavEntry[];
}

const SECTIONS: NavSection[] = [
  {
    id: "operacion",
    label: "Operación",
    items: [
      { id: "panel", label: "Panel", href: "/dashboard", icon: LayoutDashboardIcon },
      { id: "pos", label: "Punto de venta", href: "/dashboard/ventas/nueva", icon: StoreIcon },
      { id: "ventas", label: "Ventas", href: "/dashboard/ventas", icon: ReceiptTextIcon },
      { id: "inventario", label: "Inventario", href: "/dashboard/inventario", icon: PackageIcon },
    ],
  },
  {
    id: "abastecimiento",
    label: "Abastecimiento",
    items: [
      { id: "compras", label: "Compras", href: "/dashboard/compras", icon: ShoppingCartIcon },
      { id: "recepcion", label: "Recepción", href: "/dashboard/compras/recepcion", icon: TruckIcon },
      { id: "proveedores", label: "Proveedores", href: "/dashboard/proveedores", icon: BoxesIcon },
    ],
  },
  {
    id: "calidad",
    label: "Calidad y análisis",
    items: [
      { id: "auditoria", label: "Auditoría 5S", href: "/dashboard/auditoria", icon: ClipboardCheckIcon },
      { id: "reportes", label: "Reportes", href: "/dashboard/reportes", icon: ChartColumnIcon },
      { id: "pronosticos", label: "Pronósticos", href: "/dashboard/pronosticos", icon: TrendingUpIcon },
    ],
  },
  {
    id: "administracion",
    label: "Administración",
    items: [
      { id: "clientes", label: "Clientes", href: "/dashboard/clientes", icon: UsersIcon },
      { id: "usuarios", label: "Usuarios", href: "/dashboard/usuarios", icon: UserCogIcon },
    ],
  },
];

export function navForRole(role: Role | null): NavGroup[] {
  return SECTIONS.map((section) => ({
    id: section.id,
    label: section.label,
    items: section.items
      .filter((item) => canAccess(item.href, role))
      .map<NavItem>((item) => ({
        id: item.id,
        label: item.label,
        href: item.href,
        icon: item.icon,
      })),
  })).filter((group) => group.items.length > 0);
}

export function mobileNavForRole(role: Role | null): NavItem[] {
  const wanted = ["/dashboard", "/dashboard/inventario", "/dashboard/ventas", "/dashboard/compras"];
  const groups = navForRole(role);
  return groups
    .flatMap((group) => group.items)
    .filter((item) => wanted.includes(item.href))
    .sort((a, b) => wanted.indexOf(a.href) - wanted.indexOf(b.href));
}

export function activeHrefForPath(pathname: string, groups: NavGroup[]): string {
  const hrefs = groups.flatMap((group) => group.items.map((item) => item.href));
  const matches = hrefs
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length);
  return matches[0] ?? pathname;
}

export function titleForPath(pathname: string, groups: NavGroup[]): string {
  const active = activeHrefForPath(pathname, groups);
  for (const group of groups) {
    const item = group.items.find((entry) => entry.href === active);
    if (item) return item.label;
  }
  return "SWGVI";
}
