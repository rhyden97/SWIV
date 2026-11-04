import * as React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";

import { AppShell } from "@/components/blocks/app-shell/app-shell";
import { Spinner } from "@/components/ui/spinner";
import { DemoBanner } from "@/components/app/demo-banner";
import { IS_DEMO } from "@/lib/env";
import { DemoPanel } from "@/features/demo/panel";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_LABELS } from "@/lib/contracts";
import { useResetDemo } from "@/features/analytics/api";
import { useTheme } from "@/components/ui/theme-provider";
import { toast } from "@/components/ui/toast";
import type { RenderLinkFn } from "@/components/blocks/app-shell/types";
import {
  activeHrefForPath,
  mobileNavForRole,
  navForRole,
  titleForPath,
} from "@/app/nav";

const renderLink: RenderLinkFn = ({ href, className, children, onClick, ...rest }) => (
  <Link to={href} className={className} onClick={onClick} {...rest}>
    {children}
  </Link>
);

function Brand() {
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-md bg-primary font-mono text-[10px] font-bold tracking-tight text-primary-foreground"
      >
        SW
      </span>
      <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-foreground">
        SWGVI
      </span>
    </span>
  );
}

function BrandCollapsed() {
  return (
    <span
      aria-hidden="true"
      className="grid size-7 place-items-center rounded-md bg-primary font-mono text-[10px] font-bold text-primary-foreground"
    >
      SW
    </span>
  );
}

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, role, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const reset = useResetDemo();

  const groups = React.useMemo(() => navForRole(role), [role]);
  const activeHref = activeHrefForPath(location.pathname, groups);
  const title = titleForPath(location.pathname, groups);

  const handleUserAction = (action: "profile" | "settings" | "logout") => {
    if (action === "logout") {
      logout();
      navigate("/login", { replace: true });
      return;
    }
    toast.add({
      title: "Disponible en el backend real",
      description:
        "La demo no expone edición de perfil ni ajustes de cuenta. El endpoint vive en el Worker documentado en backend/.",
    });
  };

  const handleReset = () => {
    reset.mutate(undefined, {
      onSuccess: () => toast.success("Datos de demostración restablecidos"),
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {IS_DEMO ? <DemoBanner onReset={handleReset} isResetting={reset.isPending} /> : null}

      <AppShell
        groups={groups}
        activeHref={activeHref}
        brand={<Brand />}
        brandCollapsed={<BrandCollapsed />}
        navbarTitle={
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            {title}
          </span>
        }
        renderLink={renderLink}
        user={
          session
            ? {
                name: session.nombre,
                email: session.email,
                role: ROLE_LABELS[session.rol],
              }
            : undefined
        }
        onUserAction={handleUserAction}
        showSearch={false}
        notifications={[]}
        themeMode={resolvedTheme}
        onToggleTheme={toggleTheme}
        mobileBottomNavItems={mobileNavForRole(role)}
        navbarActions={<DemoPanel />}
        contentClassName="p-0"
      >
        <div className="mx-auto w-full max-w-[96rem] px-[var(--space-section)] py-[var(--space-section)]">
          <React.Suspense
            fallback={
              <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
                <Spinner /> Cargando módulo…
              </div>
            }
          >
            <Outlet />
          </React.Suspense>
        </div>
      </AppShell>
    </div>
  );
}
