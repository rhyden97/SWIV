import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api, buildQuery } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/client";
import {
  dashboardSchema,
  forecastSchema,
  reportSchema,
} from "@/lib/contracts";

export function useDashboard(days = 30) {
  return useQuery({
    queryKey: queryKeys.dashboard(days),
    queryFn: ({ signal }) =>
      api.get(`/api/dashboard${buildQuery({ days })}`, dashboardSchema, signal),
  });
}

export function useReport(desde: string, hasta: string) {
  return useQuery({
    queryKey: queryKeys.report(desde, hasta),
    queryFn: ({ signal }) =>
      api.get(
        `/api/reportes${buildQuery({ desde, hasta })}`,
        reportSchema,
        signal,
      ),
    enabled: Boolean(desde && hasta),
  });
}

export function useForecasts() {
  return useQuery({
    queryKey: queryKeys.forecasts,
    queryFn: ({ signal }) =>
      api.get("/api/pronosticos", z.array(forecastSchema), signal),
  });
}

export function useResetDemo() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/api/demo/reset", {}),
    onSuccess: () => {
      void client.invalidateQueries();
    },
  });
}
