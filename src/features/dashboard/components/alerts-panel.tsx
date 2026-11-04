import { AlertTriangleIcon, ArrowRightIcon, PackageXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SeverityBadge } from "@/components/app/status-badge";
import { formatNumber } from "@/lib/format";
import type { StockAlert } from "@/lib/contracts";

export function AlertsPanel({
  alerts,
  onOpenInventory,
}: {
  alerts: StockAlert[];
  onOpenInventory: () => void;
}) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="alerts-heading">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangleIcon className="size-4 text-warning" aria-hidden="true" />
          <h2 id="alerts-heading" className="text-sm font-semibold text-foreground">
            Reposición sugerida
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {formatNumber(alerts.length)}
        </span>
      </div>

      {alerts.length === 0 ? (
        <p className="rounded-md border-[length:var(--border-width)] border-border bg-card px-3 py-6 text-center text-sm text-muted-foreground">
          Sin alertas de stock. Todos los productos están sobre su punto de reorden.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex items-start gap-3 rounded-md border-[length:var(--border-width)] border-border bg-card px-3 py-2.5"
            >
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded border-[length:var(--border-width)] border-border bg-muted/50 text-muted-foreground">
                <PackageXIcon className="size-3.5" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-medium text-foreground">
                    {alert.nombre}
                  </span>
                  <SeverityBadge severity={alert.severidad} />
                </div>
                <span className="text-xs text-muted-foreground">{alert.mensaje}</span>
              </div>
              <span className="hidden shrink-0 font-mono text-[11px] text-muted-foreground sm:block">
                {alert.sku}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Separator />
      <Button variant="ghost" size="sm" className="w-fit" onClick={onOpenInventory}>
        Ir a inventario
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </section>
  );
}
