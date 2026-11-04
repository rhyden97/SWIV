import * as React from "react";
import { PlusIcon } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { DataTable, DataTableColumnHeader, dataTableFeatures } from "@/components/blocks/dashboard/data-table";
import { ConfirmDialog } from "@/components/blocks/overlays/confirm-dialog";
import { StateView } from "@/components/app/state-view";
import { RowActions } from "@/components/app/row-actions";
import { toast } from "@/components/ui/toast";
import { useCustomers, useDeleteCustomer } from "@/features/catalog/api";
import { useAuth } from "@/lib/auth/auth-context";
import { canWrite } from "@/lib/permissions";
import { formatDate } from "@/lib/format";
import type { Customer } from "@/lib/contracts";
import { CustomerForm } from "@/features/catalog/components/customer-form";

const columnHelper = createColumnHelper<typeof dataTableFeatures, Customer>();

export default function CustomersPage() {
  const { role } = useAuth();
  const canManage = canWrite(role, "catalogos");
  const customers = useCustomers();
  const remove = useDeleteCustomer();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | null>(null);
  const [deleting, setDeleting] = React.useState<Customer | null>(null);

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("nombre", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Cliente" />,
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">
                {row.original.nombre}
              </span>
              <span className="text-xs text-muted-foreground">
                {row.original.direccion || "sin dirección"}
              </span>
            </div>
          ),
        }),
        columnHelper.accessor("telefono", {
          header: "Teléfono",
          cell: ({ getValue }) => (
            <span className="font-mono text-xs text-muted-foreground">{getValue() || "—"}</span>
          ),
        }),
        columnHelper.accessor("email", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Correo" />,
          cell: ({ getValue }) => (
            <span className="text-xs text-muted-foreground">{getValue() || "—"}</span>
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
          cell: ({ row }) =>
            canManage ? (
              <RowActions
                label={row.original.nombre}
                onEdit={() => {
                  setEditing(row.original);
                  setFormOpen(true);
                }}
                onDelete={() => setDeleting(row.original)}
              />
            ) : null,
        }),
      ]),
    [canManage],
  );

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Cliente desactivado");
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo desactivar");
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Clientes"
        description="Cartera de mostrador y talleres con contacto y dirección."
        badge={<span className="eyebrow">catálogo</span>}
        primaryAction={
          canManage
            ? {
                id: "nuevo",
                label: "Nuevo cliente",
                icon: PlusIcon,
                onClick: () => {
                  setEditing(null);
                  setFormOpen(true);
                },
              }
            : undefined
        }
      />

      <StateView
        isLoading={customers.isLoading}
        error={customers.error}
        onRetry={() => void customers.refetch()}
        isEmpty={(customers.data?.length ?? 0) === 0}
        emptyTitle="Sin clientes"
        emptyDescription="Registra el primer cliente para asociarlo a una venta."
        emptyAction={
          canManage
            ? {
                label: "Nuevo cliente",
                onClick: () => {
                  setEditing(null);
                  setFormOpen(true);
                },
              }
            : undefined
        }
      >
        <DataTable
          columns={columns}
          data={customers.data ?? []}
          getRowId={(row) => row.id}
          searchKey="nombre"
          searchPlaceholder="Buscar cliente…"
          enableColumnVisibility={false}
          emptyTitle="Sin coincidencias"
          emptyDescription="Prueba con otro nombre."
        />
      </StateView>

      <CustomerForm open={formOpen} onOpenChange={setFormOpen} customer={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Desactivar cliente"
        description={`${deleting?.nombre ?? "El cliente"} dejará de aparecer en el POS. Sus ventas históricas se conservan.`}
        confirmLabel="Desactivar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
