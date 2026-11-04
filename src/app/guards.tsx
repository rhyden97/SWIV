import * as React from "react";
import { Navigate, useLocation } from "react-router";

import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/lib/auth/auth-context";
import { canAccess } from "@/lib/permissions";

export function FullScreenLoader({ label = "Preparando la sesión…" }: { label?: string }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-sm text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <Spinner />
      {label}
    </div>
  );
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, role, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <FullScreenLoader />;

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!canAccess(location.pathname, role)) {
    return <Navigate to="/dashboard/acceso-denegado" replace />;
  }

  return <>{children}</>;
}

export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();

  if (!ready) return <FullScreenLoader label="Comprobando sesión…" />;
  if (session) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}
