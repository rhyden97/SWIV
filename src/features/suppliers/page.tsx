import * as React from "react";
import { PlusIcon } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { DataTable, DataTableColumnHeader, dataTableFeatures } from "@/components/blocks/dashboard/data-table";
import { ConfirmDialog } from "@/components/blocks/overlays/confirm-dialog";
import { StateView } from "@/components/app/state-view";
import { RowActions } from "@/components/app/row-actions";
import { ToneBadge } from "@/components/app/status-badge";
import { toast } from "@/components/ui/toast";
import { useDeleteSupplier, useSuppliers } from "@/features/catalog/api";
import { SupplierForm } from "@/features/catalog/components/supplier-form";
import { useAuth } from "@/lib/auth/auth-context";
import { canWrite } from "@/lib/permissions";
import { formatNumber } from "@/lib/format";
import type { Supplier } from "@/lib/contracts";

const columnHelper = createColumnHelper<typeof dataTableFeatures, Supplier>();

export default function SuppliersPage() {
  const { role } = useAuth();
  const canManage = canWrite(role, "inventario");
  const suppliers = useSuppliers();
  const remove = useDeleteSupplier();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Supplier | null>(null);
  const [deleting, setDeleting] = React.useState<Supplier | null>(null);

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("nombre", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Proveedor" />,
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">
                {row.original.nombre}
              </span>
              <span className="text-xs text-muted-foreground">
                {row.original.contacto || "sin contacto"}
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
        columnHelper.accessor("leadTimeDias", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Entrega" />,
          cell: ({ getValue }) => (
            <ToneBadge tone={getValue() <= 5 ? "success" : getValue() <= 10 ? "warning" : "neutral"}>
              {formatNumber(getValue())} días
            </ToneBadge>
          ),
        }),
        columnHelper.accessor("direccion", {
          header: "Dirección",
          cell: ({ getValue }) => (
            <span className="line-clamp-1 text-xs text-muted-foreground">{getValue() || "—"}</span>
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
      toast.success("Proveedor desactivado");
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo desactivar");
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Proveedores"
        description="Fuentes de abastecimiento, contacto y tiempo de entrega."
        primaryAction={
          canManage
            ? {
                id: "nuevo",
                label: "Nuevo proveedor",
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
        isLoading={suppliers.isLoading}
        error={suppliers.error}
        onRetry={() => void suppliers.refetch()}
        isEmpty={(suppliers.data?.length ?? 0) === 0}
        emptyTitle="Sin proveedores"
        emptyDescription="Agrega un proveedor para generar órdenes de compra."
        emptyAction={
          canManage
            ? {
                label: "Nuevo proveedor",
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
          data={suppliers.data ?? []}
          getRowId={(row) => row.id}
          searchKey="nombre"
          searchPlaceholder="Buscar proveedor…"
          enableColumnVisibility={false}
          emptyTitle="Sin coincidencias"
          emptyDescription="Prueba con otro nombre."
        />
      </StateView>

      <SupplierForm open={formOpen} onOpenChange={setFormOpen} supplier={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Desactivar proveedor"
        description={`${deleting?.nombre ?? "El proveedor"} dejará de estar disponible para nuevas órdenes.`}
        confirmLabel="Desactivar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
