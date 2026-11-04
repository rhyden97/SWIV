import * as React from "react";
import { ClipboardListIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StateView } from "@/components/app/state-view";
import { ToneBadge } from "@/components/app/status-badge";
import { toast } from "@/components/ui/toast";
import { useCountTasks, useUpdateCount } from "@/features/audit/api";
import type { CountTask } from "@/lib/contracts";
import { formatNumber } from "@/lib/format";

const STATUS_TONE: Record<CountTask["estado"], "neutral" | "warning" | "success"> = {
  pendiente: "neutral",
  en_proceso: "warning",
  completado: "success",
};

const STATUS_LABEL: Record<CountTask["estado"], string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  completado: "Completado",
};

function CountRow({ task }: { task: CountTask }) {
  const update = useUpdateCount();
  const [value, setValue] = React.useState(task.stockContado ?? task.stockSistema);
  const difference = value - task.stockSistema;

  const submit = async () => {
    try {
      await update.mutateAsync({ id: task.id, stockContado: value });
      toast.success(`Conteo de ${task.sku} registrado`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo registrar el conteo");
    }
  };

  return (
    <div className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_auto] sm:items-center">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm text-foreground">{task.productoNombre}</span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {task.sku} · {task.areaNombre}
        </span>
      </div>

      <div className="flex flex-col text-xs text-muted-foreground">
        <span className="eyebrow">sistema</span>
        <span className="font-mono tabular-nums text-foreground">{formatNumber(task.stockSistema)}</span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`count-${task.id}`} className="eyebrow">
          contado
        </label>
        <Input
          id={`count-${task.id}`}
          type="number"
          min={0}
          value={value}
          disabled={task.estado === "completado" || update.isPending}
          onChange={(event) => setValue(Math.max(0, Number(event.target.value) || 0))}
          className="h-8"
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        {task.estado === "completado" ? (
          <ToneBadge tone={STATUS_TONE.completado}>{STATUS_LABEL.completado}</ToneBadge>
        ) : (
          <Button size="sm" variant="outline" onClick={() => void submit()} disabled={update.isPending}>
            Registrar
          </Button>
        )}
        {difference !== 0 && task.estado !== "completado" ? (
          <span
            className={`font-mono text-xs tabular-nums ${
              difference > 0 ? "text-success" : "text-destructive"
            }`}
          >
            {difference > 0 ? "+" : ""}
            {difference}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function CountPanel() {
  const counts = useCountTasks();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <ClipboardListIcon className="size-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-foreground">Conteo cíclico</h2>
      </div>

      <StateView
        isLoading={counts.isLoading}
        error={counts.error}
        onRetry={() => void counts.refetch()}
        isEmpty={(counts.data?.length ?? 0) === 0}
        emptyTitle="Sin tareas de conteo"
        emptyDescription="Las tareas se generan por área y producto desde el plan de inventario."
      >
        <ul className="flex flex-col">
          {(counts.data ?? []).map((task, index) => (
            <li
              key={task.id}
              className={index > 0 ? "border-t-[length:var(--border-width)] border-border" : ""}
            >
              <CountRow task={task} />
            </li>
          ))}
        </ul>
      </StateView>
    </div>
  );
}
