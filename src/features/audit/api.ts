import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/client";
import {
  areaSchema,
  auditRecordInputSchema,
  auditRecordSchema,
  countTaskSchema,
  type AuditRecordInput,
} from "@/lib/contracts";

export function useAreas() {
  return useQuery({
    queryKey: queryKeys.areas,
    queryFn: ({ signal }) => api.get("/api/auditoria/areas", z.array(areaSchema), signal),
  });
}

export function useAuditRecords() {
  return useQuery({
    queryKey: queryKeys.audits,
    queryFn: ({ signal }) => api.get("/api/auditoria", z.array(auditRecordSchema), signal),
  });
}

export function useCreateAuditRecord() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: AuditRecordInput) =>
      api.post("/api/auditoria", auditRecordInputSchema.parse(input), auditRecordSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.audits });
    },
  });
}

export function useCountTasks() {
  return useQuery({
    queryKey: queryKeys.counts,
    queryFn: ({ signal }) =>
      api.get("/api/auditoria/conteos", z.array(countTaskSchema), signal),
  });
}

export function useUpdateCount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stockContado }: { id: string; stockContado: number }) =>
      api.put(`/api/auditoria/conteos/${id}`, { stockContado }, countTaskSchema),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.counts });
      void client.invalidateQueries({ queryKey: queryKeys.products });
      void client.invalidateQueries({ queryKey: queryKeys.movements });
    },
  });
}
