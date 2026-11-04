import { FlaskConicalIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DemoBannerProps {
  onReset?: () => void;
  isResetting?: boolean;
  className?: string;
}

/**
 * Aviso permanente de que los datos son sintéticos.
 * Es la corrección directa del fallback silencioso de la v1.
 */
export function DemoBanner({ onReset, isResetting = false, className }: DemoBannerProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 border-[length:var(--border-width)] border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground",
        className,
      )}
    >
      <FlaskConicalIcon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
      <p className="min-w-0 flex-1">
        <span className="font-medium text-foreground">Modo demostración.</span>{" "}
        Los datos son sintéticos y los genera una API simulada en el navegador
        (MSW). No hay conexión con Supabase ni con un backend real.
      </p>
      {onReset ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onReset}
          disabled={isResetting}
        >
          <RotateCcwIcon data-icon="inline-start" />
          {isResetting ? "Restableciendo…" : "Restablecer datos"}
        </Button>
      ) : null}
    </div>
  );
}
