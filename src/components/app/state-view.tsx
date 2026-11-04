import type { ReactNode } from "react";
import { AlertCircleIcon, InboxIcon, RefreshCwIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/blocks/dashboard/empty-state";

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
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>No se pudieron cargar los datos</AlertTitle>
        <AlertDescription className="flex flex-col gap-3">
          <span>{errorMessage(error)}</span>
          {onRetry ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-fit"
              onClick={onRetry}
            >
              <RefreshCwIcon data-icon="inline-start" />
              Reintentar
            </Button>
          ) : null}
        </AlertDescription>
      </Alert>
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
