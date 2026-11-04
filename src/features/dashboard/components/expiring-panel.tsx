import { CalendarClockIcon } from "lucide-react";

import { formatDate, formatNumber } from "@/lib/format";
import { ToneBadge } from "@/components/app/status-badge";
import type { ExpiringLot } from "@/lib/contracts";

export function ExpiringPanel({ lots }: { lots: ExpiringLot[] }) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="expiring-heading">
      <div className="flex items-center gap-2">
        <CalendarClockIcon className="size-4 text-primary" aria-hidden="true" />
        <h2 id="expiring-heading" className="text-sm font-semibold text-foreground">
          Lotes por vencer
        </h2>
      </div>

      {lots.length === 0 ? (
        <p className="rounded-md border-[length:var(--border-width)] border-border bg-card px-3 py-6 text-center text-sm text-muted-foreground">
          No hay lotes con vencimiento en los próximos 45 días.
        </p>
      ) : (
        <ul className="flex flex-col">
          {lots.map((lot, index) => (
            <li
              key={lot.id}
              className={`flex flex-wrap items-center justify-between gap-2 py-2.5 ${
                index > 0 ? "border-t-[length:var(--border-width)] border-border" : ""
              }`}
            >
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm text-foreground">{lot.nombre}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {lot.lote} · {formatNumber(lot.cantidad)} u.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs tabular-nums text-muted-foreground">
                  {formatDate(lot.venceEn)}
                </span>
                <ToneBadge tone={lot.diasRestantes <= 15 ? "danger" : "warning"}>
                  {lot.diasRestantes} d
                </ToneBadge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
