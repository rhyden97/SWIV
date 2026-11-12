import * as React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import {
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/ui/theme-provider";
import { toast } from "@/components/ui/toast";
import { DemoPanel } from "@/features/demo/panel";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_LABELS, type Role } from "@/lib/contracts";
import { IS_DEMO } from "@/lib/env";
import { cn } from "@/lib/utils";
import {
  activeHrefForPath,
  navForRole,
  titleForPath,
  type NavSection,
} from "@/app/nav";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function Wordmark({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <Link to="/dashboard" className="text-lg font-semibold tracking-[-0.04em] text-foreground">
        SWGVI
      </Link>
    );
  }

  return (
    <Link to="/dashboard" className="flex flex-col gap-0.5">
      <span className="text-xl font-semibold leading-none tracking-[-0.04em] text-foreground">
        SWGVI
      </span>
      <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
        Ferretería
      </span>
    </Link>
  );
}

function NavList({
  sections,
  pathname,
  onNavigate,
}: {
  sections: NavSection[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = activeHrefForPath(pathname, sections);

  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-6">
      {sections.map((section) => (
        <div key={section.id} className="flex flex-col gap-1">
          <p className="mb-0.5 px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
            {section.label}
          </p>
          {section.links.map((link) => {
            const isActive = active === link.href;
            return (
              <Link
                key={link.id}
                to={link.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[13px] transition-colors",
                  isActive
                    ? "bg-foreground font-medium text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function SessionMenu({
  name,
  role,
  isDark,
  onToggleTheme,
  onAction,
}: {
  name: string;
  role: Role | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onAction: (action: "profile" | "settings" | "logout") => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted"
            aria-label="Menú de sesión"
          />
        }
      >
        <span className="grid size-7 shrink-0 place-items-center rounded bg-muted font-mono text-[10px] font-semibold text-foreground">
          {initials(name)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-xs font-medium text-foreground">{name}</span>
          <span className="truncate text-[10px] text-muted-foreground">
            {role ? ROLE_LABELS[role] : "Sin rol"}
          </span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Sesión
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onAction("profile")}>
          <UserIcon /> Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onAction("settings")}>
          <SettingsIcon /> Ajustes
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onToggleTheme}>
          {isDark ? <SunIcon /> : <MoonIcon />}
          Modo oscuro
          <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
            {isDark ? "Activo" : "Inactivo"}
          </span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onAction("logout")}>
          <LogOutIcon /> Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppFrame() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, role, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const sections = React.useMemo(() => navForRole(role), [role]);
  const sectionTitle = titleForPath(location.pathname, sections);

  const handleAction = (action: "profile" | "settings" | "logout") => {
    setMobileOpen(false);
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-[1680px]">
        <aside className="sticky top-0 hidden h-screen w-[14.5rem] shrink-0 flex-col justify-between border-r-[length:var(--border-width)] border-border px-4 py-6 lg:flex">
          <div className="flex flex-col gap-10">
            <Wordmark />
            <NavList sections={sections} pathname={location.pathname} />
          </div>

          <div className="flex flex-col gap-3 border-t-[length:var(--border-width)] border-border pt-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    IS_DEMO ? "bg-primary" : "bg-success",
                  )}
                  aria-hidden="true"
                />
                {IS_DEMO ? "Entorno demo" : "API conectada"}
              </span>
              {IS_DEMO ? <DemoPanel compact /> : null}
            </div>
            {session ? (
              <SessionMenu
                name={session.nombre}
                role={role}
                isDark={resolvedTheme === "dark"}
                onToggleTheme={toggleTheme}
                onAction={handleAction}
              />
            ) : null}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-[length:var(--border-width)] border-border bg-background/95 px-4 py-3 backdrop-blur-sm lg:hidden">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Abrir navegación"
                onClick={() => setMobileOpen(true)}
              >
                <MenuIcon />
              </Button>
              <Wordmark compact />
            </div>
            <div className="flex items-center gap-2">
              {IS_DEMO ? (
                <Badge variant="outline" className="font-mono text-[9px] uppercase tracking-[0.12em]">
                  Demo
                </Badge>
              ) : null}
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {sectionTitle}
              </span>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
            <div className="mx-auto w-full max-w-[1400px]">
              <React.Suspense
                fallback={
                  <div className="flex min-h-72 items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Spinner /> Cargando módulo…
                  </div>
                }
              >
                <Outlet />
              </React.Suspense>
            </div>
          </main>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[86vw] max-w-xs gap-6 overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="sr-only">Navegación</SheetTitle>
          </SheetHeader>
          <Wordmark />
          <NavList sections={sections} pathname={location.pathname} onNavigate={() => setMobileOpen(false)} />
          <div className="mt-auto flex flex-col gap-3 border-t-[length:var(--border-width)] border-border pt-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    IS_DEMO ? "bg-primary" : "bg-success",
                  )}
                  aria-hidden="true"
                />
                {IS_DEMO ? "Entorno demo" : "API conectada"}
              </span>
              {IS_DEMO ? <DemoPanel compact /> : null}
            </div>
            {session ? (
              <SessionMenu
                name={session.nombre}
                role={role}
                isDark={resolvedTheme === "dark"}
                onToggleTheme={toggleTheme}
                onAction={handleAction}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
