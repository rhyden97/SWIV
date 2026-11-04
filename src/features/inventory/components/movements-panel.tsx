import { ArrowDownLeftIcon, ArrowUpRightIcon, Settings2Icon } from "lucide-react";

import { StateView } from "@/components/app/state-view";
import { ToneBadge } from "@/components/app/status-badge";
import { formatDateTime, formatNumber } from "@/lib/format";
import type { Movement } from "@/lib/contracts";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<Movement["tipo"], string> = {
  entrada: "Entrada",
  salida: "Salida",
  ajuste: "Ajuste",
  recepcion: "Recepción",
};

export function MovementsPanel({
  movements,
  isLoading,
  error,
  onRetry,
}: {
  movements: Movement[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <StateView
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      isEmpty={movements.length === 0}
      emptyTitle="Sin movimientos"
      emptyDescription="Las ventas, recepciones y ajustes de conteo aparecerán aquí."
    >
      <ul className="flex flex-col">
        {movements.slice(0, 12).map((movement, index) => {
          const positive = movement.cantidad >= 0;
          const Icon =
            movement.tipo === "ajuste"
              ? Settings2Icon
              : positive
                ? ArrowDownLeftIcon
                : ArrowUpRightIcon;

          return (
            <li
              key={movement.id}
              className={cn(
                "flex flex-wrap items-center gap-3 py-2.5",
                index > 0 && "border-t-[length:var(--border-width)] border-border",
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded border-[length:var(--border-width)]",
                  movement.tipo === "ajuste"
                    ? "border-border bg-muted/50 text-muted-foreground"
                    : positive
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-warning/30 bg-warning/10 text-foreground",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
              </span>

              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm text-foreground">{movement.productoNombre}</span>
                <span className="text-xs text-muted-foreground">{movement.motivo}</span>
              </div>

              <ToneBadge tone={movement.tipo === "ajuste" ? "neutral" : positive ? "success" : "warning"}>
                {TYPE_LABEL[movement.tipo]}
              </ToneBadge>

              <span
                className={cn(
                  "w-16 text-right font-mono text-xs tabular-nums",
                  positive ? "text-success" : "text-foreground",
                )}
              >
                {positive ? "+" : ""}
                {formatNumber(movement.cantidad)}
              </span>

              <span className="hidden w-32 text-right text-xs tabular-nums text-muted-foreground md:block">
                {formatDateTime(movement.fecha)}
              </span>
            </li>
          );
        })}
      </ul>
    </StateView>
  );
}
