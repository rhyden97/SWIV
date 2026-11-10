import * as React from "react";
import type { ReactNode } from "react";
import { InboxIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/blocks/dashboard/empty-state";
import { toast } from "@/components/ui/toast";

export interface StateViewProps {
  isLoading?: boolean;
  error?: unknown;
  isEmpty?: boolean;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: { label: string; onClick: () => void };
  skeleton?: ReactNode;
  children: ReactNode;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string") return error;
  return "Ocurrió un error inesperado.";
}

/**
 * Matriz única de estados para vistas con datos: carga, error, vacío y éxito.
 * Nunca sustituye un error por datos de ejemplo.
 */
export function StateView({
  isLoading = false,
  error,
  isEmpty = false,
  onRetry,
  emptyTitle = "Sin registros",
  emptyDescription = "Todavía no hay información para mostrar con estos filtros.",
  emptyAction,
  skeleton,
  children,
}: StateViewProps) {
  const lastError = React.useRef<unknown>(null);

  React.useEffect(() => {
    if (!error || lastError.current === error) return;
    lastError.current = error;
    toast.error("No se pudieron cargar los datos", {
      description: errorMessage(error),
    });
  }, [error]);

  if (isLoading) {
    return (
      skeleton ?? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-live="polite">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )
    );
  }

  if (error) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border-[length:var(--border-width)] border-border bg-muted/30 px-4 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-sm font-medium text-foreground">Datos no disponibles</p>
          <p className="text-sm text-muted-foreground">
            Reintenta la carga. El detalle del error se muestra en un aviso.
          </p>
        </div>
        {onRetry ? (
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            Reintentar
          </Button>
        ) : null}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        icon={InboxIcon}
        title={emptyTitle}
        description={emptyDescription}
        primaryAction={emptyAction}
      />
    );
  }

  return <>{children}</>;
}
