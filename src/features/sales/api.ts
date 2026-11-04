import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api, buildQuery } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/client";
import { saleInputSchema, saleSchema, type SaleInput } from "@/lib/contracts";

export function useSales(filters: { q?: string; metodo?: string } = {}) {
  return useQuery({
    queryKey: [...queryKeys.sales, filters],
    queryFn: ({ signal }) =>
      api.get(
        `/api/ventas${buildQuery({ q: filters.q, metodo: filters.metodo })}`,
        z.array(saleSchema),
        signal,
      ),
  });
}

export function useCreateSale() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaleInput) =>
      api.post("/api/ventas", saleInputSchema.parse(input), saleSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.sales });
      void client.invalidateQueries({ queryKey: queryKeys.products });
      void client.invalidateQueries({ queryKey: queryKeys.dashboard(30) });
      void client.invalidateQueries({ queryKey: queryKeys.movements });
    },
  });
}
