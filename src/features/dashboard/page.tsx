import * as React from "react";
import { useNavigate } from "react-router";
import {
  AlertTriangleIcon,
  BoxesIcon,
  PackageIcon,
  ReceiptTextIcon,
  ShoppingCartIcon,
  TrendingUpIcon,
} from "lucide-react";

import { KpiCard } from "@/components/blocks/dashboard/kpi-card";
import { PageHeader } from "@/components/blocks/responsive/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NativeSelect } from "@/components/app/native-select";
import { StateView } from "@/components/app/state-view";
import { useDashboard } from "@/features/analytics/api";
import { useAuth } from "@/lib/auth/auth-context";
import { canWrite } from "@/lib/permissions";
import { formatCurrency, formatCurrencyCompact, formatNumber, formatPercent } from "@/lib/format";
import { SalesChart } from "@/components/app/sales-chart";
import { AlertsPanel } from "./components/alerts-panel";
import { ExpiringPanel } from "./components/expiring-panel";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const [days, setDays] = React.useState(30);
  const query = useDashboard(days);

  return (
    <div className="page">
      <PageHeader
        title="Panel operativo"
        description="Ventas, reposición y calidad del almacén en una sola lectura."
        badge={<span className="eyebrow">últimos {days} días</span>}
        secondaryActions={[
          {
            id: "reportes",
            label: "Reportes",
            icon: TrendingUpIcon,
            variant: "outline",
            onClick: () => navigate("/dashboard/reportes"),
          },
        ]}
        primaryAction={
          canWrite(role, "ventas")
            ? {
                id: "pos",
                label: "Nueva venta",
                icon: ReceiptTextIcon,
                onClick: () => navigate("/dashboard/ventas/nueva"),
              }
            : undefined
        }
        extra={
          <NativeSelect
            aria-label="Periodo del panel"
            value={String(days)}
            onChange={(event) => setDays(Number(event.target.value))}
            className="w-32"
          >
            <option value="7">7 días</option>
            <option value="30">30 días</option>
            <option value="60">60 días</option>
            <option value="90">90 días</option>
          </NativeSelect>
        }
      />

      <StateView
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
      >
        {query.data ? (
          <>
            <div className="kpi-grid">
              <KpiCard
                label="Vendido"
                value={formatCurrency(query.data.ventasMes)}
                delta={formatPercent(query.data.crecimientoVentas)}
                trend={query.data.crecimientoVentas >= 0 ? "up" : "down"}
                hint={`vs. ${formatCurrencyCompact(query.data.ventasMesAnterior)} del periodo anterior`}
                icon={TrendingUpIcon}
              />
              <KpiCard
                label="Ticket promedio"
                value={formatCurrency(query.data.ticketPromedio)}
                hint={`${formatNumber(query.data.serie.reduce((sum, point) => sum + point.ordenes, 0))} ventas registradas`}
                icon={ReceiptTextIcon}
              />
              <KpiCard
                label="Compras abiertas"
                value={formatNumber(query.data.ordenesAbiertas)}
                hint="borrador, enviadas y en tránsito"
                icon={ShoppingCartIcon}
              />
              <KpiCard
                label="Alertas de stock"
                value={formatNumber(query.data.alertasStock)}
                delta={`${query.data.agotados} agotados`}
                trend={query.data.agotados > 0 ? "down" : "neutral"}
                hint="bajo punto de reorden"
                icon={AlertTriangleIcon}
              />
              <KpiCard
                label="Valor inventario"
                value={formatCurrencyCompact(query.data.valorInventario)}
                hint="valuado a costo unitario"
                icon={BoxesIcon}
              />
              <KpiCard
                label="Productos"
                value={formatNumber(query.data.productosActivos)}
                hint="catálogo de repuestos"
                icon={PackageIcon}
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Ventas por día</CardTitle>
              </CardHeader>
              <CardContent>
                <SalesChart data={query.data.serie} />
              </CardContent>
            </Card>

            <div className="grid items-start gap-[var(--space-section)] lg:grid-cols-2">
              <Card>
                <CardContent>
                  <AlertsPanel
                    alerts={query.data.alertas}
                    onOpenInventory={() => navigate("/dashboard/inventario")}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <ExpiringPanel lots={query.data.vencimientos} />
                </CardContent>
              </Card>
            </div>
          </>
        ) : null}
      </StateView>
    </div>
  );
}
