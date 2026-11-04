import * as React from "react";

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { NativeSelect } from "@/components/app/native-select";
import { toast } from "@/components/ui/toast";
import { useCreateAuditRecord } from "@/features/audit/api";
import { auditRecordInputSchema, type Area } from "@/lib/contracts";
import { isApiError } from "@/lib/api/error";
import { cn } from "@/lib/utils";

const CRITERIA = [
  { id: "seiri", label: "Seiri · clasificar" },
  { id: "seiton", label: "Seiton · ordenar" },
  { id: "seiso", label: "Seiso · limpiar" },
  { id: "seiketsu", label: "Seiketsu · estandarizar" },
  { id: "shitsuke", label: "Shitsuke · disciplina" },
] as const;

export function AuditForm({
  open,
  onOpenChange,
  areas,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  areas: Area[];
}) {
  const create = useCreateAuditRecord();
  const [areaId, setAreaId] = React.useState("");
  const [scores, setScores] = React.useState<Record<string, number>>(
    Object.fromEntries(CRITERIA.map((criterion) => [criterion.id, 16])),
  );
  const [observaciones, setObservaciones] = React.useState("");
  const [evidencia, setEvidencia] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setAreaId(areas[0]?.id ?? "");
    setScores(Object.fromEntries(CRITERIA.map((criterion) => [criterion.id, 16])));
    setObservaciones("");
    setEvidencia(null);
    setError(null);
  }, [open, areas]);

  const total = Object.values(scores).reduce((sum, value) => sum + value, 0);

  const submit = async () => {
    setError(null);
    const parsed = auditRecordInputSchema.safeParse({
      areaId,
      puntaje: total,
      observaciones,
      evidenciaNombre: evidencia,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisa los datos de la inspección.");
      return;
    }

    try {
      await create.mutateAsync(parsed.data);
      toast.success(`Inspección registrada con ${total}/100`);
      onOpenChange(false);
    } catch (caught) {
      setError(
        isApiError(caught) || caught instanceof Error
          ? caught.message
          : "No se pudo registrar la inspección",
      );
    }
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-xl">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Nueva inspección 5S</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            Cinco criterios, 20 puntos cada uno. El puntaje total es la suma y queda
            asociado al área inspeccionada.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form
          noValidate
          className="flex min-h-0 flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <div className="max-h-[58vh] overflow-y-auto py-1">
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="area">Área</FieldLabel>
                <NativeSelect
                  id="area"
                  value={areaId}
                  onChange={(event) => setAreaId(event.target.value)}
                >
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.nombre} · {area.responsable}
                    </option>
                  ))}
                </NativeSelect>
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                {CRITERIA.map((criterion) => (
                  <Field key={criterion.id}>
                    <FieldLabel htmlFor={criterion.id} className="text-xs font-normal">
                      {criterion.label}
                    </FieldLabel>
                    <Input
                      id={criterion.id}
                      type="number"
                      min={0}
                      max={20}
                      value={scores[criterion.id] ?? 0}
                      onChange={(event) => {
                        const value = Math.min(20, Math.max(0, Number(event.target.value) || 0));
                        setScores((current) => ({ ...current, [criterion.id]: value }));
                      }}
                    />
                  </Field>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-md border-[length:var(--border-width)] border-border bg-muted/40 px-3 py-2">
                <span className="text-sm text-muted-foreground">Puntaje total</span>
                <span
                  className={cn(
                    "font-mono text-lg tabular-nums",
                    total >= 90
                      ? "text-success"
                      : total >= 70
                        ? "text-foreground"
                        : "text-destructive",
                  )}
                >
                  {total}/100
                </span>
              </div>

              <Field>
                <FieldLabel htmlFor="observaciones">Observaciones</FieldLabel>
                <Textarea
                  id="observaciones"
                  rows={3}
                  value={observaciones}
                  onChange={(event) => setObservaciones(event.target.value)}
                  placeholder="Pasillos despejados, falta rotular dos estantes…"
                />
                <FieldError>{null}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="evidencia">Evidencia (opcional)</FieldLabel>
                <Input
                  id="evidencia"
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) {
                      setEvidencia(null);
                      return;
                    }
                    if (file.size > 2 * 1024 * 1024) {
                      setError("La evidencia no puede superar 2 MB.");
                      event.target.value = "";
                      return;
                    }
                    if (!file.type.startsWith("image/")) {
                      setError("La evidencia debe ser una imagen.");
                      event.target.value = "";
                      return;
                    }
                    setError(null);
                    setEvidencia(file.name);
                  }}
                />
                <FieldDescription>
                  Validación local de tipo y tamaño. En producción la carga la resuelve el
                  Worker; aquí solo se registra el nombre.
                </FieldDescription>
              </Field>

              {error ? (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}
            </FieldGroup>
          </div>

          <ResponsiveDialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Registrando…" : "Registrar inspección"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
