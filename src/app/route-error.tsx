import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { AlertCircleIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Error inesperado al renderizar la vista.";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-lg flex-col gap-4">
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Algo salió mal</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
        <Button nativeButton={false} render={<Link to="/dashboard" />}>Volver al panel</Button>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="text-2xl font-semibold text-foreground">Esa página no existe</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        El enlace puede haber cambiado. Vuelve al panel para continuar con la
        demostración.
      </p>
      <Button nativeButton={false} render={<Link to="/dashboard" />}>Ir al panel</Button>
    </div>
  );
}
