import { describe, expect, it } from "vitest";
import { canAccess, canWrite } from "@/lib/permissions";

describe("acceso por ruta", () => {
  it("deja pasar al administrador a cualquier módulo", () => {
    expect(canAccess("/dashboard/usuarios", "administrador")).toBe(true);
    expect(canAccess("/dashboard/reportes", "administrador")).toBe(true);
  });

  it("bloquea usuarios a almacén y ventas", () => {
    expect(canAccess("/dashboard/usuarios", "almacen")).toBe(false);
    expect(canAccess("/dashboard/usuarios", "ventas")).toBe(false);
  });

  it("bloquea el POS al rol almacén", () => {
    expect(canAccess("/dashboard/ventas/nueva", "almacen")).toBe(false);
    expect(canAccess("/dashboard/ventas/nueva", "ventas")).toBe(true);
  });

  it("bloquea reportes al rol ventas", () => {
    expect(canAccess("/dashboard/reportes", "ventas")).toBe(false);
    expect(canAccess("/dashboard/reportes", "visitante")).toBe(true);
  });

  it("niega todo sin sesión", () => {
    expect(canAccess("/dashboard", null)).toBe(false);
  });

  it("usa la regla más específica en rutas anidadas", () => {
    expect(canAccess("/dashboard/compras/nueva", "visitante")).toBe(false);
    expect(canAccess("/dashboard/compras", "visitante")).toBe(true);
  });
});

describe("capacidad de escritura", () => {
  it("el visitante nunca escribe", () => {
    expect(canWrite("visitante", "ventas")).toBe(false);
    expect(canWrite("visitante", "inventario")).toBe(false);
  });

  it("almacén escribe inventario y compras, no usuarios", () => {
    expect(canWrite("almacen", "inventario")).toBe(true);
    expect(canWrite("almacen", "compras")).toBe(true);
    expect(canWrite("almacen", "usuarios")).toBe(false);
  });

  it("ventas escribe POS y catálogo de clientes", () => {
    expect(canWrite("ventas", "ventas")).toBe(true);
    expect(canWrite("ventas", "catalogos")).toBe(true);
    expect(canWrite("ventas", "compras")).toBe(false);
  });
});
