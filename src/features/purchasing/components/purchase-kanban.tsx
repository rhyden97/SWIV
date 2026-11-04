import { useNavigate } from "react-router";
import { ArrowRightIcon, PackageCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PurchaseStatusBadge } from "@/components/app/status-badge";
import { useChangePurchaseStatus } from "@/features/purchasing/api";
import type { Purchase, PurchaseStatus } from "@/lib/contracts";
import { formatCurrency, formatDate } from "@/lib/format";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const COLUMNS: Array<{ id: PurchaseStatus; label: string }> = [
  { id: "borrador", label: "Borrador" },
  { id: "enviada", label: "Enviada" },
  { id: "en_transito", label: "En tránsito" },
  { id: "recibida", label: "Recibida" },
];

const NEXT: Partial<Record<PurchaseStatus, PurchaseStatus>> = {
  borrador: "enviada",
  enviada: "en_transito",
};

const NEXT_LABEL: Partial<Record<PurchaseStatus, string>> = {
  borrador: "Enviar",
  enviada: "Despachar",
};

export function PurchaseKanban({ orders }: { orders: Purchase[] }) {
  const navigate = useNavigate();
  const change = useChangePurchaseStatus();

  const advance = async (order: Purchase) => {
    const next = NEXT[order.estado];
    if (!next) return;
    try {
      await change.mutateAsync({ id: order.id, estado: next });
      toast.success(`${order.folio} → ${next === "enviada" ? "enviada" : "en tránsito"}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo cambiar el estado");
    }
  };

  return (
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((column) => {
        const items = orders.filter((order) => order.estado === column.id);
        const total = items.reduce((sum, order) => sum + order.total, 0);

        return (
          <section
            key={column.id}
            aria-label={column.label}
            className="flex min-w-0 flex-col gap-2 rounded-lg border-[length:var(--border-width)] border-border bg-muted/25 p-2"
          >
            <header className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-semibold tracking-wide text-foreground">
                {column.label}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {items.length}
              </span>
            </header>
            <p className="px-1 font-mono text-[10px] tabular-nums text-muted-foreground">
              {formatCurrency(total)}
            </p>

            <ul className="flex flex-col gap-2">
              {items.map((order) => {
                const pending = order.items.reduce(
                  (sum, item) => sum + (item.cantidad - item.recibido),
                  0,
                );

                return (
                  <li key={order.id}>
                    <article className="flex flex-col gap-2 rounded-md border-[length:var(--border-width)] border-border bg-card p-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {order.folio}
                        </span>
                        <PurchaseStatusBadge status={order.estado} />
                      </div>

                      <div className="flex flex-col">
                        <span className="truncate text-sm font-medium text-foreground">
                          {order.proveedorNombre}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {pending > 0 ? `${pending} u. pendientes` : "completa"} ·{" "}
                          {formatDate(order.entregaEstimada)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold tabular-nums text-foreground">
                          {formatCurrency(order.total)}
                        </span>

                        {NEXT[order.estado] ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={change.isPending}
                            onClick={() => void advance(order)}
                          >
                            {NEXT_LABEL[order.estado]}
                            <ArrowRightIcon data-icon="inline-end" />
                          </Button>
                        ) : order.estado === "en_transito" ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => navigate("/dashboard/compras/recepcion")}
                          >
                            <PackageCheckIcon data-icon="inline-start" />
                            Recibir
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  </li>
                );
              })}

              {items.length === 0 ? (
                <li
                  className={cn(
                    "rounded-md border-[length:var(--border-width)] border-dashed border-border px-2 py-6 text-center text-xs text-muted-foreground",
                  )}
                >
                  Sin órdenes
                </li>
              ) : null}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

