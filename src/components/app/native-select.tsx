import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Select nativo estilizado con tokens. Se usa para filtros y formularios
 * donde el control del sistema aporta teclado y accesibilidad sin coste.
 */
export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.ComponentProps<"select">
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-[var(--control-height)] w-full min-w-0 rounded-md border-[length:var(--border-width)] border-input bg-background px-2 text-sm text-foreground outline-none transition-colors",
      "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  >
    {children}
  </select>
));

NativeSelect.displayName = "NativeSelect";
