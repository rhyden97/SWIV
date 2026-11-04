import * as React from "react";
import { ClipboardCheckIcon, PlusIcon } from "lucide-react";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StateView } from "@/components/app/state-view";
import { ToneBadge } from "@/components/app/status-badge";
import { useAreas, useAuditRecords } from "@/features/audit/api";
import { useAuth } from "@/lib/auth/auth-context";
import { canWrite } from "@/lib/permissions";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AuditForm } from "./components/audit-form";
import { CountPanel } from "./components/count-panel";

function scoreTone(score: number): "success" | "warning" | "danger" {
  if (score >= 90) return "success";
  if (score >= 70) return "warning";
  return "danger";
}

export default function AuditPage() {
  const { role } = useAuth();
  const canManage = canWrite(role, "auditoria");
  const [formOpen, setFormOpen] = React.useState(false);

  const areas = useAreas();
  const records = useAuditRecords();

  const summary = React.useMemo(() => {
    const items = areas.data ?? [];
    return items.map((area) => {
      const areaRecords = (records.data ?? []).filter((record) => record.areaId === area.id);
      const latest = areaRecords[0];
      const average =
        areaRecords.length > 0
          ? Math.round(
              areaRecords.reduce((sum, record) => sum + record.puntaje, 0) / areaRecords.length,
            )
          : null;
      return { area, latest, average, count: areaRecords.length };
    });
  }, [areas.data, records.data]);

  return (
    <div className="page">
      <PageHeader
        title="Auditoría 5S"
        description="Inspecciones por área, evidencias y conteo cíclico con ajuste trazable."
        badge={<span className="eyebrow">calidad</span>}
        primaryAction={
          canManage
            ? {
                id: "inspeccion",
                label: "Nueva inspección",
                icon: PlusIcon,
                onClick: () => setFormOpen(true),
              }
            : undefined
        }
      />

      <StateView
        isLoading={areas.isLoading || records.isLoading}
        error={areas.error ?? records.error}
        onRetry={() => {
          void areas.refetch();
          void records.refetch();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summary.map(({ area, latest, average, count }) => (
            <Card key={area.id}>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {area.nombre}
                    </span>
                    <span className="text-xs text-muted-foreground">{area.responsable}</span>
                  </div>
                  {latest ? (
                    <ToneBadge tone={scoreTone(latest.puntaje)}>{latest.puntaje}/100</ToneBadge>
                  ) : (
                    <ToneBadge tone="neutral">sin datos</ToneBadge>
                  )}
                </div>

                <Progress
                  value={average ?? 0}
                  aria-label={`Puntaje promedio de ${area.nombre}`}
                  className={cn(
                    "h-1.5",
                    average === null && "opacity-40",
                  )}
                />

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{count} inspecciones</span>
                  <span className="tabular-nums">
                    {latest ? formatDate(latest.fecha) : "—"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="inspecciones" mobileVariant="segmented">
          <TabsList>
            <TabsTrigger value="inspecciones">Inspecciones</TabsTrigger>
            <TabsTrigger value="conteo">Conteo cíclico</TabsTrigger>
          </TabsList>

          <TabsContent value="inspecciones" className="pt-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <ClipboardCheckIcon className="size-4 text-primary" aria-hidden="true" />
                  Historial reciente
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(records.data ?? []).length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    Aún no hay inspecciones registradas.
                  </p>
                ) : (
                  <ul className="flex flex-col">
                    {(records.data ?? []).slice(0, 12).map((record, index) => (
                      <li
                        key={record.id}
                        className={cn(
                          "flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5",
                          index > 0 && "border-t-[length:var(--border-width)] border-border",
                        )}
                      >
                        <ToneBadge tone={scoreTone(record.puntaje)}>{record.puntaje}/100</ToneBadge>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm text-foreground">
                            {record.areaNombre}
                          </span>
                          <span className="line-clamp-1 text-xs text-muted-foreground">
                            {record.observaciones || "Sin observaciones"}
                          </span>
                        </div>
                        {record.evidenciaNombre ? (
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {record.evidenciaNombre}
                          </span>
                        ) : null}
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {formatDate(record.fecha)}
                        </span>
                        <span className="hidden text-xs text-muted-foreground sm:block">
                          {record.usuarioNombre}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="conteo" className="pt-3">
            <Card>
              <CardContent>
                <CountPanel />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </StateView>

      <AuditForm open={formOpen} onOpenChange={setFormOpen} areas={areas.data ?? []} />
    </div>
  );
}
