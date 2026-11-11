import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangleIcon, FlaskConicalIcon, InboxIcon, SlidersHorizontalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { NativeSelect } from "@/components/app/native-select";
import { RoleBadge } from "@/components/app/role-badge";
import { useAuth } from "@/lib/auth/auth-context";
import {
  getDemoControls,
  setDemoControls,
  subscribeDemoControls,
  type DemoControls,
} from "@/lib/demo-controls";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, type Role } from "@/lib/contracts";
import { IS_DEMO } from "@/lib/env";
import { useResetDemo } from "@/features/analytics/api";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const ROLES: Role[] = ["administrador", "almacen", "ventas", "visitante"];

function useDemoControlsState(): DemoControls {
  return React.useSyncExternalStore(
    subscribeDemoControls,
    getDemoControls,
    getDemoControls,
  );
}

export function DemoPanel({ compact = false }: { compact?: boolean } = {}) {
  const controls = useDemoControlsState();
  const { role, login } = useAuth();
  const client = useQueryClient();
  const reset = useResetDemo();
  const [open, setOpen] = React.useState(false);

  const handleRole = async (next: Role) => {
    if (next === role) return;
    try {
      await login(next);
      client.clear();
      toast.success(`Sesión demo: ${ROLE_LABELS[next]}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo cambiar de rol");
    }
  };

  const handleReset = () => {
    reset.mutate(undefined, {
      onSuccess: () => {
        toast.success("Datos de demostración restablecidos");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size={compact ? "icon-sm" : "sm"}
            aria-label="Abrir panel de demostración"
          />
        }
      >
        <SlidersHorizontalIcon data-icon={compact ? undefined : "inline-start"} />
        {compact ? null : <span>Panel demo</span>}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center gap-2 px-4 pt-4">
          <FlaskConicalIcon className="size-4 text-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">Entorno de demostración</p>
            <p className="text-xs text-muted-foreground">
              {IS_DEMO
                ? "API simulada con MSW. Nada sale del navegador."
                : "Conectado al Worker real. Los datos persisten en D1."}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-4 py-4">
          <div className="flex flex-col gap-2">
            <p className="eyebrow">Rol activo</p>
            <div className="grid grid-cols-2 gap-1.5">
              {ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void handleRole(item)}
                  aria-pressed={role === item}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-md border-[length:var(--border-width)] px-2.5 py-2 text-left text-xs transition-colors",
                    role === item
                      ? "border-primary/50 bg-primary/8 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  <span className="font-medium text-foreground">{ROLE_LABELS[item]}</span>
                  <span className="line-clamp-2 leading-snug">{ROLE_DESCRIPTIONS[item]}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              <span className="text-xs text-muted-foreground">Sesión actual:</span>
              <RoleBadge role={role} />
            </div>
          </div>

          {IS_DEMO ? (
            <>
          <Separator />

          <div className="flex flex-col gap-2.5">
            <p className="eyebrow">Forzar estados</p>

            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="demo-force-error" className="flex items-center gap-2 text-xs font-normal">
                <AlertTriangleIcon className="size-3.5 text-destructive" aria-hidden="true" />
                Error de API
              </Label>
              <Switch
                id="demo-force-error"
                checked={controls.forceError}
                onCheckedChange={(checked) => {
                  setDemoControls({ forceError: Boolean(checked), forceEmpty: false });
                  void client.resetQueries();
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="demo-force-empty" className="flex items-center gap-2 text-xs font-normal">
                <InboxIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                Listas vacías
              </Label>
              <Switch
                id="demo-force-empty"
                checked={controls.forceEmpty}
                onCheckedChange={(checked) => {
                  setDemoControls({ forceEmpty: Boolean(checked), forceError: false });
                  void client.resetQueries();
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="demo-latency" className="text-xs font-normal">
                Latencia simulada
              </Label>
              <NativeSelect
                id="demo-latency"
                value={String(controls.latencyMs)}
                onChange={(event) =>
                  setDemoControls({ latencyMs: Number(event.target.value) })
                }
                className="h-8 w-28 text-xs"
              >
                <option value="0">Sin latencia</option>
                <option value="240">240 ms</option>
                <option value="800">800 ms</option>
                <option value="1600">1.6 s</option>
              </NativeSelect>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Los cambios de rol reescriben el estado de la API y vacían la caché de consultas.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={reset.isPending}
            >
              {reset.isPending ? "Restableciendo…" : "Restablecer datos y controles"}
            </Button>
          </div>
            </>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
