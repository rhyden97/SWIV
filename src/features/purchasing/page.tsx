import * as React from "react";
import { useNavigate } from "react-router";
import { PlusIcon, TruckIcon } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { DataTable, DataTableColumnHeader, dataTableFeatures } from "@/components/blocks/dashboard/data-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StateView } from "@/components/app/state-view";
import { PurchaseStatusBadge } from "@/components/app/status-badge";
import { usePurchases } from "@/features/purchasing/api";
import { useAuth } from "@/lib/auth/auth-context";
import { canWrite } from "@/lib/permissions";
import type { Purchase } from "@/lib/contracts";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { PurchaseKanban } from "./components/purchase-kanban";

const columnHelper = createColumnHelper<typeof dataTableFeatures, Purchase>();

export default function PurchasesPage() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const orders = usePurchases();

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("folio", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Orden" />,
          cell: ({ getValue }) => (
            <span className="font-mono text-xs text-foreground">{getValue()}</span>
          ),
        }),
        columnHelper.accessor("proveedorNombre", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Proveedor" />,
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm text-foreground">{row.original.proveedorNombre}</span>
              <span className="text-xs text-muted-foreground">
                {formatNumber(row.original.items.length)} línea
                {row.original.items.length === 1 ? "" : "s"}
              </span>
            </div>
          ),
        }),
        columnHelper.accessor("estado", {
          header: "Estado",
          filterFn: "equalsString",
          cell: ({ getValue }) => <PurchaseStatusBadge status={getValue()} />,
        }),
        columnHelper.accessor("fecha", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Creada" />,
          cell: ({ getValue }) => (
            <span className="text-xs tabular-nums text-muted-foreground">
              {formatDate(getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("entregaEstimada", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Entrega" />,
          cell: ({ getValue }) => (
            <span className="text-xs tabular-nums text-muted-foreground">
              {formatDate(getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("total", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Total" />,
          cell: ({ getValue }) => (
            <span className="text-sm font-semibold tabular-nums text-foreground">
              {formatCurrency(getValue())}
            </span>
          ),
        }),
      ]),
    [],
  );

  return (
    <div className="page">
      <PageHeader
        title="Compras"
        description="Ciclo completo: borrador, envío, tránsito y recepción con actualización de costo."
        secondaryActions={[
          {
            id: "recepcion",
            label: "Recepción",
            icon: TruckIcon,
            variant: "outline",
            onClick: () => navigate("/dashboard/compras/recepcion"),
          },
        ]}
        primaryAction={
          canWrite(role, "compras")
            ? {
                id: "nueva",
                label: "Nueva orden",
                icon: PlusIcon,
                onClick: () => navigate("/dashboard/compras/nueva"),
              }
            : undefined
        }
      />

      <StateView
        isLoading={orders.isLoading}
        error={orders.error}
        onRetry={() => void orders.refetch()}
      >
        <Tabs defaultValue="tablero" mobileVariant="segmented">
          <TabsList>
            <TabsTrigger value="tablero">Tablero</TabsTrigger>
            <TabsTrigger value="lista">Lista</TabsTrigger>
          </TabsList>

          <TabsContent value="tablero" className="pt-3">
            <PurchaseKanban orders={orders.data ?? []} />
          </TabsContent>

          <TabsContent value="lista" className="pt-3">
            <DataTable
              columns={columns}
              data={orders.data ?? []}
              getRowId={(row) => row.id}
              searchKey="proveedorNombre"
              searchPlaceholder="Buscar por proveedor…"
              filterColumn="estado"
              filterLabel="Estado"
              filterOptions={[
                { value: "borrador", label: "Borrador" },
                { value: "enviada", label: "Enviada" },
                { value: "en_transito", label: "En tránsito" },
                { value: "recibida", label: "Recibida" },
                { value: "cancelada", label: "Cancelada" },
              ]}
              emptyTitle="Sin órdenes"
              emptyDescription="Crea una orden de compra para reponer stock."
            />
          </TabsContent>
        </Tabs>
      </StateView>
    </div>
  );
}
