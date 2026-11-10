import * as React from "react";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BackgroundPattern } from "@/components/blocks/backgrounds/background-pattern";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, type Role } from "@/lib/contracts";
import { IS_DEMO } from "@/lib/env";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const ROLES: Role[] = ["administrador", "almacen", "ventas", "visitante"];

export default function LoginPage() {
  const { login } = useAuth();
  const [selected, setSelected] = React.useState<Role>("administrador");
  const [pending, setPending] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    try {
      await login(selected);
      toast.success(`Sesión iniciada como ${ROLE_LABELS[selected].toLowerCase()}`);
    } catch (error) {
      toast.error("No se pudo iniciar la demo", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10">
      <BackgroundPattern
        variant="blueprint"
        tone="primary"
        mask="radial"
        scale="lg"
        opacity={0.4}
      />

      <div className="relative flex w-full max-w-md flex-col gap-7">
        <header className="flex flex-col items-center gap-1.5 text-center">
          <h1 className="text-5xl font-semibold leading-none tracking-[-0.05em] text-foreground">
            SWGVI
          </h1>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Ventas e inventario
          </p>
        </header>

        <Card className="bg-card/95 backdrop-blur-[2px]">
          <CardContent className="flex flex-col gap-4">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div
                role="radiogroup"
                aria-label="Rol de demostración"
                className="flex flex-col gap-1.5"
              >
                {ROLES.map((role) => {
                  const active = selected === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelected(role)}
                      className={cn(
                        "flex items-start gap-3 rounded-md border-[length:var(--border-width)] px-3 py-2.5 text-left transition-colors",
                        active
                          ? "border-foreground/30 bg-muted"
                          : "border-transparent hover:bg-muted/60",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1 grid size-4 shrink-0 place-items-center rounded-full border-[length:var(--border-width)]",
                          active ? "border-foreground" : "border-input",
                        )}
                      >
                        {active ? <span className="size-2 rounded-full bg-foreground" /> : null}
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {ROLE_LABELS[role]}
                          </span>
                          {role === "visitante" ? (
                            <Badge variant="outline" className="font-normal">
                              solo lectura
                            </Badge>
                          ) : null}
                        </span>
                        <span className="text-xs leading-snug text-muted-foreground">
                          {ROLE_DESCRIPTIONS[role]}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <Button type="submit" disabled={pending} className="w-full">
                {pending ? "Entrando…" : "Entrar"}
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {IS_DEMO ? "API simulada · MSW · sin datos reales" : "Worker real · D1 + R2 · JWT"}
        </p>
      </div>
    </main>
  );
}
