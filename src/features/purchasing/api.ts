import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/client";
import {
  purchaseInputSchema,
  purchaseSchema,
  receiveInputSchema,
  type PurchaseInput,
  type PurchaseStatus,
  type ReceiveInput,
} from "@/lib/contracts";

export function usePurchases() {
  return useQuery({
    queryKey: queryKeys.purchases,
    queryFn: ({ signal }) =>
      api.get("/api/ordenes", z.array(purchaseSchema), signal),
  });
}

export function useCreatePurchase() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: PurchaseInput) =>
      api.post("/api/ordenes", purchaseInputSchema.parse(input), purchaseSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.purchases });
      void client.invalidateQueries({ queryKey: queryKeys.dashboard(30) });
    },
  });
}

export function useChangePurchaseStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, estado }: { id: string; estado: PurchaseStatus }) =>
      api.put(`/api/ordenes/${id}`, { estado }, purchaseSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.purchases });
    },
  });
}

export function useReceivePurchase() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReceiveInput }) =>
      api.post(
        `/api/ordenes/${id}/recibir`,
        receiveInputSchema.parse(input),
        purchaseSchema,
      ),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.purchases });
      void client.invalidateQueries({ queryKey: queryKeys.products });
      void client.invalidateQueries({ queryKey: queryKeys.movements });
    },
  });
}
