import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/error";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

export const queryKeys = {
  dashboard: (days: number) => ["dashboard", days] as const,
  products: ["productos"] as const,
  customers: ["clientes"] as const,
  suppliers: ["proveedores"] as const,
  sales: ["ventas"] as const,
  purchases: ["ordenes"] as const,
  areas: ["areas"] as const,
  audits: ["auditoria"] as const,
  counts: ["conteos"] as const,
  movements: ["movimientos"] as const,
  users: ["usuarios"] as const,
  report: (desde: string, hasta: string) => ["reporte", desde, hasta] as const,
  forecasts: ["pronosticos"] as const,
  forecast: (productId: string) => ["pronosticos", productId] as const,
};
