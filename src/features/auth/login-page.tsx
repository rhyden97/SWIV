import * as React from "react";
import {
  ArrowRightIcon,
  BoxesIcon,
  ClipboardCheckIcon,
  FlaskConicalIcon,
  ReceiptTextIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, type Role } from "@/lib/contracts";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { IS_DEMO } from "@/lib/env";

const ROLES: Role[] = ["administrador", "almacen", "ventas", "visitante"];

const HIGHLIGHTS = [
  {
    icon: ReceiptTextIcon,
    title: "Punto de venta con stock real",
    description:
      "Cada venta descuenta inventario en la misma transacción y deja movimiento auditado.",
  },
  {
    icon: BoxesIcon,
    title: "Compras que cierran el ciclo",
    description:
      "Orden, tránsito y recepción actualizan costo, stock y trazabilidad por lote.",
  },
  {
    icon: ClipboardCheckIcon,
    title: "Calidad 5S medible",
    description:
      "Checklists por área, conteo cíclico y ajustes con motivo, no ediciones silenciosas.",
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [selected, setSelected] = React.useState<Role>("administrador");
  const [pending, setPending] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    try {
      await login(selected);
      toast.success(`Bienvenido, ${ROLE_LABELS[selected].toLowerCase()}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo iniciar la demo");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative flex flex-col justify-between gap-10 border-[length:var(--border-width)] border-border bg-sidebar p-6 sm:p-10 lg:border-r lg:border-b-0 lg:border-l-0 lg:border-t-0">
        <header className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-md bg-primary font-mono text-[11px] font-bold text-primary-foreground"
          >
            SW
          </span>
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.16em] text-foreground">
              SWGVI
            </p>
            <p className="text-xs text-muted-foreground">Ventas e inventario</p>
          </div>
        </header>

        <div className="flex max-w-xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="eyebrow">Demostración de portafolio</p>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
              Un tablero para vender, reponer y auditar sin planillas paralelas.
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Reescritura de un sistema de repuestos de automoción: la v1 dependía
              de Supabase y de datos de ejemplo silenciosos; esta versión separa
              contratos, roles y estados de error de forma explícita.
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md border-[length:var(--border-width)] border-border bg-card text-primary">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <footer className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <FlaskConicalIcon className="size-3.5 text-primary" aria-hidden="true" />
          {IS_DEMO
            ? "API simulada con MSW · sin Supabase · sin datos reales"
            : "Worker real · D1 + R2 · JWT de demostración"}
        </footer>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-foreground">Entrar a la demo</h2>
              <p className="text-sm text-muted-foreground">
                Elige un rol. No hay contraseña: la sesión es local y el mock API
                valida los permisos en cada petición.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div role="radiogroup" aria-label="Rol de demostración" className="flex flex-col gap-2">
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
                          ? "border-primary/50 bg-primary/8"
                          : "border-border bg-background hover:bg-muted/60",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1 grid size-4 shrink-0 place-items-center rounded-full border-[length:var(--border-width)]",
                          active ? "border-primary" : "border-input",
                        )}
                      >
                        {active ? (
                          <span className="size-2 rounded-full bg-primary" />
                        ) : null}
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
                {pending ? "Entrando…" : "Entrar a la demostración"}
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </form>

            <div className="hairline pt-4 text-xs text-muted-foreground">
              ¿Buscas el código? El repositorio incluye el contrato del Worker en{" "}
              <span className="font-mono text-foreground">backend/</span>. Esta demo corre
              entera en el navegador.
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
