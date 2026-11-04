import * as React from "react";
import { DownloadIcon, FileSpreadsheetIcon, ReceiptTextIcon, TrendingUpIcon } from "lucide-react";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { KpiCard } from "@/components/blocks/dashboard/kpi-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { StateView } from "@/components/app/state-view";
import { SalesChart } from "@/components/app/sales-chart";
import { useReport } from "@/features/analytics/api";
import { useAuth } from "@/lib/auth/auth-context";
import { PAYMENT_LABELS, type PaymentMethod } from "@/lib/contracts";
import { addDays, formatCurrency, formatNumber, toIsoDate } from "@/lib/format";
import { exportReportCsv, exportReportPdf } from "./export";

export default function ReportsPage() {
  const { role } = useAuth();
  const today = toIsoDate(new Date());
  const [hasta, setHasta] = React.useState(today);
  const [desde, setDesde] = React.useState(toIsoDate(addDays(new Date(), -29)));

  const report = useReport(desde, hasta);
  const data = report.data;

  const maxMethod = Math.max(1, ...(data?.porMetodoPago.map((item) => item.total) ?? [0]));

  return (
    <div className="page">
      <PageHeader
        title="Reportes"
        description="Corte por periodo, métodos de pago y productos que sostienen la venta."
        badge={<span className="eyebrow">analítica</span>}
        extra={
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Desde
              <Input
                type="date"
                value={desde}
                max={hasta}
                onChange={(event) => setDesde(event.target.value)}
                className="h-8 w-40"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Hasta
              <Input
                type="date"
                value={hasta}
                min={desde}
                max={today}
                onChange={(event) => setHasta(event.target.value)}
                className="h-8 w-40"
              />
            </label>
          </div>
        }
        secondaryActions={
          role === "administrador"
            ? [
                {
                  id: "csv",
                  label: "Exportar CSV",
                  icon: FileSpreadsheetIcon,
                  variant: "outline",
                  onClick: () => data && exportReportCsv(data),
                  disabled: !data,
                },
                {
                  id: "pdf",
                  label: "PDF",
                  icon: DownloadIcon,
                  variant: "outline",
                  onClick: () => data && exportReportPdf(data),
                  disabled: !data,
                },
              ]
            : undefined
        }
      />

      <StateView
        isLoading={report.isLoading}
        error={report.error}
        onRetry={() => void report.refetch()}
        skeleton={
          <div className="flex flex-col gap-3">
            <div className="kpi-grid">
              <div className="h-24 animate-pulse rounded-lg border-[length:var(--border-width)] border-border bg-muted/40" />
              <div className="h-24 animate-pulse rounded-lg border-[length:var(--border-width)] border-border bg-muted/40" />
              <div className="h-24 animate-pulse rounded-lg border-[length:var(--border-width)] border-border bg-muted/40" />
            </div>
            <div className="h-64 animate-pulse rounded-lg border-[length:var(--border-width)] border-border bg-muted/40" />
          </div>
        }
      >
        {data ? (
          <>
            <div className="kpi-grid">
              <KpiCard
                label="Total vendido"
                value={formatCurrency(data.totalVendido)}
                hint={`${formatNumber(data.ordenes)} órdenes`}
                icon={TrendingUpIcon}
              />
              <KpiCard
                label="Ticket promedio"
                value={formatCurrency(data.ticketPromedio)}
                hint="por venta registrada"
                icon={ReceiptTextIcon}
              />
              <KpiCard
                label="Top productos"
                value={formatNumber(data.topProductos.length)}
                hint="en el ranking del periodo"
                icon={FileSpreadsheetIcon}
              />
              <KpiCard
                label="Día más alto"
                value={formatCurrency(Math.max(...data.porDia.map((point) => point.total), 0))}
                hint="pico diario"
                icon={TrendingUpIcon}
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Venta diaria</CardTitle>
              </CardHeader>
              <CardContent>
                <SalesChart data={data.porDia} />
              </CardContent>
            </Card>

            <div className="grid items-start gap-[var(--space-section)] lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Métodos de pago</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    {data.porMetodoPago.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Sin ventas en el periodo.</p>
                    ) : (
                      data.porMetodoPago.map((item) => (
                        <div key={item.metodo} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-foreground">
                              {PAYMENT_LABELS[item.metodo as PaymentMethod] ?? item.metodo}
                            </span>
                            <span className="font-mono tabular-nums text-muted-foreground">
                              {formatCurrency(item.total)} · {item.ordenes}
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${(item.total / maxMethod) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Productos líderes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="flex flex-col">
                      {data.topProductos.slice(0, 6).map((item, index) => (
                        <li
                          key={item.productoId}
                          className={`flex items-center justify-between gap-2 py-2 ${
                            index > 0 ? "border-t-[length:var(--border-width)] border-border" : ""
                          }`}
                        >
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate text-sm text-foreground">{item.nombre}</span>
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {item.sku}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium tabular-nums text-foreground">
                              {formatCurrency(item.total)}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {formatNumber(item.cantidad)} u.
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <Separator className="my-2" />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-fit"
                      onClick={() => exportReportCsv(data)}
                    >
                      <FileSpreadsheetIcon data-icon="inline-start" />
                      Exportar detalle
                    </Button>
                  </CardContent>
                </Card>
            </div>
          </>
        ) : null}
      </StateView>
    </div>
  );
}
