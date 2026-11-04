import { Link } from "react-router";
import { ShieldAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_LABELS } from "@/lib/contracts";

export default function AccessDeniedPage() {
  const { role } = useAuth();

  return (
    <div className="page">
      <Card className="mx-auto w-full max-w-lg">
        <CardContent className="flex flex-col items-start gap-4">
          <span className="grid size-10 place-items-center rounded-md border-[length:var(--border-width)] border-destructive/30 bg-destructive/10 text-destructive">
            <ShieldAlertIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-semibold text-foreground">Acceso restringido</h1>
            <p className="text-sm text-muted-foreground">
              El rol <strong className="text-foreground">{role ? ROLE_LABELS[role] : "sin sesión"}</strong>{" "}
              no tiene permiso para esta sección. Cambia de rol desde el panel de
              demostración o vuelve al panel principal.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link to="/dashboard" />}>Volver al panel</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
