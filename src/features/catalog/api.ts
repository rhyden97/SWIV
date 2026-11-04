import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildQuery } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/client";
import {
  customerInputSchema,
  customerSchema,
  movementSchema,
  productInputSchema,
  productSchema,
  supplierInputSchema,
  supplierSchema,
  userInputSchema,
  userSchema,
  type CustomerInput,
  type ProductInput,
  type SupplierInput,
  type UserInput,
} from "@/lib/contracts";
import { z } from "zod";

export interface ProductFilters {
  q?: string;
  categoria?: string;
  bajoStock?: boolean;
}

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: [...queryKeys.products, filters],
    queryFn: ({ signal }) =>
      api.get(
        `/api/productos${buildQuery({
          q: filters.q,
          categoria: filters.categoria,
          bajoStock: filters.bajoStock ? "true" : undefined,
        })}`,
        z.array(productSchema),
        signal,
      ),
  });
}

export function useCreateProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) =>
      api.post("/api/productos", productInputSchema.parse(input), productSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.products });
      void client.invalidateQueries({ queryKey: queryKeys.dashboard(30) });
    },
  });
}

export function useUpdateProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<ProductInput> & { id: string }) =>
      api.put(`/api/productos/${id}`, input, productSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.products });
    },
  });
}

export function useDeleteProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/productos/${id}`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.products });
    },
  });
}

export function useCustomers() {
  return useQuery({
    queryKey: queryKeys.customers,
    queryFn: ({ signal }) =>
      api.get("/api/clientes", z.array(customerSchema), signal),
  });
}

export function useCreateCustomer() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CustomerInput) =>
      api.post("/api/clientes", customerInputSchema.parse(input), customerSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.customers });
    },
  });
}

export function useUpdateCustomer() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<CustomerInput> & { id: string }) =>
      api.put(`/api/clientes/${id}`, input, customerSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.customers });
    },
  });
}

export function useDeleteCustomer() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/clientes/${id}`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.customers });
    },
  });
}

export function useSuppliers() {
  return useQuery({
    queryKey: queryKeys.suppliers,
    queryFn: ({ signal }) =>
      api.get("/api/proveedores", z.array(supplierSchema), signal),
  });
}

export function useCreateSupplier() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SupplierInput) =>
      api.post("/api/proveedores", supplierInputSchema.parse(input), supplierSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.suppliers });
    },
  });
}

export function useUpdateSupplier() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<SupplierInput> & { id: string }) =>
      api.put(`/api/proveedores/${id}`, input, supplierSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.suppliers });
    },
  });
}

export function useDeleteSupplier() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/proveedores/${id}`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.suppliers });
    },
  });
}

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: ({ signal }) => api.get("/api/usuarios", z.array(userSchema), signal),
  });
}

export function useCreateUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: UserInput) =>
      api.post("/api/usuarios", userInputSchema.parse(input), userSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.users });
    },
  });
}

export function useUpdateUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<UserInput> & { id: string }) =>
      api.put(`/api/usuarios/${id}`, input, userSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.users });
    },
  });
}

export function useDeleteUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/usuarios/${id}`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.users });
    },
  });
}

export function useMovements(enabled = true) {
  return useQuery({
    queryKey: queryKeys.movements,
    queryFn: ({ signal }) =>
      api.get("/api/movimientos", z.array(movementSchema), signal),
    enabled,
  });
}
