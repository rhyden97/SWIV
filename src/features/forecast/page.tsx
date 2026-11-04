import * as React from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalculatorIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NativeSelect } from "@/components/app/native-select";
import { StateView } from "@/components/app/state-view";
import { ToneBadge } from "@/components/app/status-badge";
import { useForecasts } from "@/features/analytics/api";
import { formatNumber, formatShortDate } from "@/lib/format";
import type { Forecast } from "@/lib/contracts";

const CONFIDENCE_TONE = {
  alta: "success",
  media: "warning",
  baja: "neutral",
} as const;

function ForecastChart({ forecast }: { forecast: Forecast }) {
  const data = [
    ...forecast.historial.map((point) => ({
      fecha: point.fecha,
      historico: point.cantidad,
      pronostico: null as number | null,
    })),
    ...forecast.pronostico.map((point) => ({
      fecha: point.fecha,
      historico: null as number | null,
      pronostico: point.cantidad,
    })),
  ];

  return (
    <div className="h-80 w-full" role="img" aria-label={`Histórico y pronóstico de ${forecast.nombre}`}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="2 4" />
          <XAxis
            dataKey="fecha"
            tickFormatter={(value: string) => formatShortDate(value)}
            tickLine={false}
            axisLine={false}
            minTickGap={30}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            width={34}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <Tooltip
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              fontSize: 12,
              color: "var(--popover-foreground)",
            }}
            labelFormatter={(label) => formatShortDate(String(label))}
          />
          <Area
            type="monotone"
            dataKey="historico"
            name="Histórico"
            stroke="var(--primary)"
            fill="var(--primary)"
            fillOpacity={0.12}
            strokeWidth={2}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="pronostico"
            name="Pronóstico"
            stroke="var(--warning)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            connectNulls={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function ForecastPage() {
  const forecasts = useForecasts();
  const [selectedId, setSelectedId] = React.useState("");

  const items = forecasts.data ?? [];
  const selected = items.find((item) => item.productoId === selectedId) ?? items[0] ?? null;

  const upcoming = selected ? selected.pronostico.slice(0, 7) : [];
  const totalUpcoming = upcoming.reduce((sum, point) => sum + point.cantidad, 0);

  return (
    <div className="page">
      <PageHeader
        title="Pronósticos de demanda"
        description="Media móvil de 7 días más tendencia reciente, calculada en TypeScript."
        badge={<span className="eyebrow">sin modelos externos</span>}
      />

      <StateView
        isLoading={forecasts.isLoading}
        error={forecasts.error}
        onRetry={() => void forecasts.refetch()}
        isEmpty={items.length === 0}
        emptyTitle="Sin historial suficiente"
        emptyDescription="Registra ventas para que el cálculo tenga señal."
      >
        <div className="data-grid data-grid--split">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-sm">Histórico y proyección</CardTitle>
              <NativeSelect
                aria-label="Producto"
                value={selected?.productoId ?? ""}
                onChange={(event) => setSelectedId(event.target.value)}
                className="h-8 w-full text-xs sm:w-80"
              >
                {items.map((item) => (
                  <option key={item.productoId} value={item.productoId}>
                    {item.sku} · {item.nombre}
                  </option>
                ))}
              </NativeSelect>
            </CardHeader>
            <CardContent>
              {selected ? <ForecastChart forecast={selected} /> : null}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-[var(--space-section)]">
            {selected ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Lectura del modelo</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">Tendencia</span>
                    <span className="flex items-center gap-1.5 text-sm font-medium tabular-nums text-foreground">
                      {selected.tendencia >= 0 ? (
                        <TrendingUpIcon className="size-4 text-success" aria-hidden="true" />
                      ) : (
                        <TrendingDownIcon className="size-4 text-destructive" aria-hidden="true" />
                      )}
                      {selected.tendencia > 0 ? "+" : ""}
                      {selected.tendencia.toFixed(1)} %
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">Promedio diario</span>
                    <span className="font-mono text-sm tabular-nums text-foreground">
                      {formatNumber(selected.promedioDiario)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">Confianza</span>
                    <ToneBadge tone={CONFIDENCE_TONE[selected.confianza]}>
                      {selected.confianza}
                    </ToneBadge>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">Próximos 7 días</span>
                    <span className="text-base font-semibold tabular-nums text-foreground">
                      {formatNumber(Math.round(totalUpcoming))} u.
                    </span>
                  </div>

                  <div className="hairline pt-3 text-xs leading-relaxed text-muted-foreground">
                    Se promedia la demanda diaria de la última semana y se compara con la
                    semana anterior. La proyección aplica esa variación con decaimiento
                    lineal. No hay red neuronal ni servicio externo.
                  </div>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardHeader className="flex flex-row items-center gap-2">
                <CalculatorIcon className="size-4 text-primary" aria-hidden="true" />
                <CardTitle className="text-sm">Los próximos 7 días</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col">
                  {upcoming.map((point, index) => (
                    <li
                      key={point.fecha}
                      className={`flex items-center justify-between py-1.5 text-sm ${
                        index > 0 ? "border-t-[length:var(--border-width)] border-border" : ""
                      }`}
                    >
                      <span className="text-muted-foreground">{formatShortDate(point.fecha)}</span>
                      <span className="font-mono tabular-nums text-foreground">
                        {point.cantidad.toFixed(1)} u.
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </StateView>
    </div>
  );
}
