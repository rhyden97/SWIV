import * as React from "react";
import { PlusIcon, ShieldCheckIcon } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { DataTable, DataTableColumnHeader, dataTableFeatures } from "@/components/blocks/dashboard/data-table";
import { ConfirmDialog } from "@/components/blocks/overlays/confirm-dialog";
import { StateView } from "@/components/app/state-view";
import { RowActions } from "@/components/app/row-actions";
import { RoleBadge } from "@/components/app/role-badge";
import { ToneBadge } from "@/components/app/status-badge";
import { toast } from "@/components/ui/toast";
import { useDeleteUser, useUsers } from "@/features/catalog/api";
import { UserForm } from "@/features/catalog/components/user-form";
import { useAuth } from "@/lib/auth/auth-context";
import { formatDate } from "@/lib/format";
import type { User } from "@/lib/contracts";

const columnHelper = createColumnHelper<typeof dataTableFeatures, User>();

export default function UsersPage() {
  const { session } = useAuth();
  const users = useUsers();
  const remove = useDeleteUser();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<User | null>(null);
  const [deleting, setDeleting] = React.useState<User | null>(null);

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("nombre", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Usuario" />,
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">
                {row.original.nombre}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {row.original.email}
              </span>
            </div>
          ),
        }),
        columnHelper.accessor("rol", {
          header: "Rol",
          filterFn: "equalsString",
          cell: ({ getValue }) => <RoleBadge role={getValue()} />,
        }),
        columnHelper.accessor("activo", {
          header: "Estado",
          cell: ({ getValue }) => (
            <ToneBadge tone={getValue() ? "success" : "neutral"}>
              {getValue() ? "Activo" : "Inactivo"}
            </ToneBadge>
          ),
        }),
        columnHelper.accessor("creadoEn", {
          header: "Alta",
          cell: ({ getValue }) => (
            <span className="text-xs tabular-nums text-muted-foreground">{formatDate(getValue())}</span>
          ),
        }),
        columnHelper.display({
          id: "actions",
          header: "",
          cell: ({ row }) => (
            <RowActions
              label={row.original.nombre}
              onEdit={() => {
                setEditing(row.original);
                setFormOpen(true);
              }}
              onDelete={
                row.original.id === session?.userId
                  ? undefined
                  : () => setDeleting(row.original)
              }
            />
          ),
        }),
      ]),
    [session?.userId],
  );

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Usuario desactivado");
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo desactivar");
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Usuarios y roles"
        description="Cuentas del sistema con rol, estado y correo verificado."
        badge={<span className="eyebrow">administración</span>}
        primaryAction={{
          id: "nuevo",
          label: "Nuevo usuario",
          icon: PlusIcon,
          onClick: () => {
            setEditing(null);
            setFormOpen(true);
          },
        }}
      />

      <div className="flex items-start gap-2 rounded-md border-[length:var(--border-width)] border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <ShieldCheckIcon className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <p>
          En esta demo el rol se elige en el panel de sesión. En producción, el Worker emite
          el token y cada endpoint vuelve a validar el rol: los guards del cliente son solo
          UX.
        </p>
      </div>

      <StateView
        isLoading={users.isLoading}
        error={users.error}
        onRetry={() => void users.refetch()}
        isEmpty={(users.data?.length ?? 0) === 0}
        emptyTitle="Sin usuarios"
        emptyDescription="Crea la primera cuenta para operar el sistema."
        emptyAction={{
          label: "Nuevo usuario",
          onClick: () => {
            setEditing(null);
            setFormOpen(true);
          },
        }}
      >
        <DataTable
          columns={columns}
          data={users.data ?? []}
          getRowId={(row) => row.id}
          searchKey="nombre"
          searchPlaceholder="Buscar usuario…"
          filterColumn="rol"
          filterLabel="Rol"
          filterOptions={[
            { value: "administrador", label: "Administración" },
            { value: "almacen", label: "Almacén" },
            { value: "ventas", label: "Ventas" },
            { value: "visitante", label: "Visitante" },
          ]}
          enableColumnVisibility={false}
          emptyTitle="Sin coincidencias"
          emptyDescription="Prueba con otro nombre o rol."
        />
      </StateView>

      <UserForm open={formOpen} onOpenChange={setFormOpen} user={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Desactivar usuario"
        description={`${deleting?.nombre ?? "El usuario"} no podrá iniciar sesión. Su historial de ventas se conserva.`}
        confirmLabel="Desactivar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
