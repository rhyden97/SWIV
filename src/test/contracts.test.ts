import { describe, expect, it } from "vitest";
import {
  customerInputSchema,
  productInputSchema,
  saleInputSchema,
  userInputSchema,
} from "@/lib/contracts";

const validProduct = {
  nombre: "Juego de llaves combinadas",
  descripcion: "",
  sku: "HER-LLA-12",
  categoria: "herramientas" as const,
  stockActual: 4,
  stockMinimo: 2,
  precioVenta: 42,
  costoUnitario: 21,
  proveedorId: null,
  clasificacionAbc: "C" as const,
  puntoReorden: 4,
  eoq: 10,
  ubicacion: "D-01",
  unidadMedida: "unidad" as const,
  activo: true,
};

describe("contratos de producto", () => {
  it("acepta un producto válido y aplica defaults", () => {
    const parsed = productInputSchema.parse(validProduct);
    expect(parsed.sku).toBe("HER-LLA-12");
    expect(parsed.activo).toBe(true);
  });

  it("rechaza SKU con minúsculas o espacios", () => {
    const result = productInputSchema.safeParse({ ...validProduct, sku: "flt ace" });
    expect(result.success).toBe(false);
  });

  it("rechaza stock negativo", () => {
    const result = productInputSchema.safeParse({ ...validProduct, stockActual: -1 });
    expect(result.success).toBe(false);
  });

  it("exige precio de venta numérico", () => {
    const result = productInputSchema.safeParse({ ...validProduct, precioVenta: "caro" });
    expect(result.success).toBe(false);
  });
});

describe("contratos de cliente", () => {
  it("normaliza campos vacíos opcionales", () => {
    const parsed = customerInputSchema.parse({ nombre: "Taller Central" });
    expect(parsed.telefono).toBe("");
    expect(parsed.email).toBe("");
    expect(parsed.activo).toBe(true);
  });

  it("rechaza correo inválido", () => {
    const result = customerInputSchema.safeParse({
      nombre: "Taller Central",
      email: "no-es-correo",
    });
    expect(result.success).toBe(false);
  });

  it("acepta correo vacío", () => {
    const result = customerInputSchema.safeParse({ nombre: "Taller Central", email: "" });
    expect(result.success).toBe(true);
  });
});

describe("contratos de venta y usuario", () => {
  it("exige al menos una línea de venta", () => {
    const result = saleInputSchema.safeParse({
      clienteId: "c_001",
      metodoPago: "efectivo",
      items: [],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza cantidades no enteras", () => {
    const result = saleInputSchema.safeParse({
      clienteId: "c_001",
      metodoPago: "qr",
      items: [{ productoId: "p_001", cantidad: 1.5 }],
    });
    expect(result.success).toBe(false);
  });

  it("limita los roles válidos", () => {
    const result = userInputSchema.safeParse({
      nombre: "Prueba",
      email: "prueba@swgvi.bo",
      rol: "superadmin",
    });
    expect(result.success).toBe(false);
  });
});
