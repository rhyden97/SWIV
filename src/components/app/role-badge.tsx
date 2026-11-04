import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS, type Role } from "@/lib/contracts";
import { cn } from "@/lib/utils";

const ROLE_TONE: Record<Role, string> = {
  administrador:
    "border-primary/30 bg-primary/10 text-primary",
  almacen:
    "border-warning/40 bg-warning/15 text-foreground",
  ventas:
    "border-success/30 bg-success/10 text-success",
  visitante:
    "border-border bg-muted text-muted-foreground",
};

export function RoleBadge({
  role,
  className,
}: {
  role: Role | null;
  className?: string;
}) {
  if (!role) return null;
  return (
    <Badge variant="outline" className={cn("font-normal", ROLE_TONE[role], className)}>
      {ROLE_LABELS[role]}
    </Badge>
  );
}
