import * as React from "react";
import { useNavigate } from "react-router";
import { MoreHorizontalIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { DataTable, DataTableColumnHeader, dataTableFeatures } from "@/components/blocks/dashboard/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/blocks/overlays/confirm-dialog";
import { StateView } from "@/components/app/state-view";
import { StockBadge, AbcBadge } from "@/components/app/status-badge";
import { useProducts, useDeleteProduct, useSuppliers, useMovements } from "@/features/catalog/api";
import { useAuth } from "@/lib/auth/auth-context";
import { canWrite } from "@/lib/permissions";
import { CATEGORIA_LABELS, type Product } from "@/lib/contracts";
import { formatCurrency, formatNumber } from "@/lib/format";
import { toast } from "@/components/ui/toast";
import { ProductForm } from "./components/product-form";
import { MovementsPanel } from "./components/movements-panel";

const columnHelper = createColumnHelper<typeof dataTableFeatures, Product>();

export default function InventoryPage() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const canManage = canWrite(role, "inventario");
  const canReadMovements = role === "administrador" || role === "almacen";

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [deleting, setDeleting] = React.useState<Product | null>(null);
  const [bajoStock, setBajoStock] = React.useState(false);

  const products = useProducts({ bajoStock });
  const suppliers = useSuppliers();
  const movements = useMovements(canReadMovements);
  const remove = useDeleteProduct();

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("sku", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="SKU" />,
          cell: ({ getValue }) => (
            <span className="font-mono text-xs text-muted-foreground">{getValue()}</span>
          ),
        }),
        columnHelper.accessor("nombre", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Producto" />,
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">
                {row.original.nombre}
              </span>
              <span className="text-xs text-muted-foreground">
                {CATEGORIA_LABELS[row.original.categoria]} · {row.original.ubicacion || "sin ubicación"}
              </span>
            </div>
          ),
        }),
        columnHelper.accessor("categoria", {
          header: "Categoría",
          filterFn: "equalsString",
          cell: ({ getValue }) => (
            <span className="text-xs text-muted-foreground">
              {CATEGORIA_LABELS[getValue()]}
            </span>
          ),
        }),
        columnHelper.accessor("stockActual", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Stock" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <span className="w-8 text-right text-sm tabular-nums text-foreground">
                {formatNumber(row.original.stockActual)}
              </span>
              <StockBadge stock={row.original.stockActual} minimo={row.original.stockMinimo} />
            </div>
          ),
        }),
        columnHelper.accessor("puntoReorden", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Reorden" />,
          cell: ({ getValue }) => (
            <span className="text-xs tabular-nums text-muted-foreground">{getValue()}</span>
          ),
        }),
        columnHelper.accessor("precioVenta", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Precio" />,
          cell: ({ getValue }) => (
            <span className="text-sm font-medium tabular-nums text-foreground">
              {formatCurrency(getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("clasificacionAbc", {
          header: "ABC",
          cell: ({ getValue }) => <AbcBadge value={getValue()} />,
        }),
        columnHelper.display({
          id: "actions",
          header: "",
          cell: ({ row }) => (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon-sm" aria-label="Acciones del producto" />}
              >
                <MoreHorizontalIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    setEditing(row.original);
                    setFormOpen(true);
                  }}
                >
                  <PencilIcon /> Editar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeleting(row.original)}
                >
                  <Trash2Icon /> Desactivar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ),
        }),
      ]),
    [],
  );

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Producto desactivado");
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo desactivar");
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Inventario"
        description="Catálogo con stock, punto de reorden y trazabilidad de movimientos."
        secondaryActions={
          canWrite(role, "compras")
            ? [
                {
                  id: "compras",
                  label: "Reponer",
                  icon: PlusIcon,
                  variant: "outline",
                  onClick: () => navigate("/dashboard/compras/nueva"),
                },
              ]
            : undefined
        }
        primaryAction={
          canManage
            ? {
                id: "nuevo",
                label: "Nuevo producto",
                icon: PlusIcon,
                onClick: () => {
                  setEditing(null);
                  setFormOpen(true);
                },
              }
            : undefined
        }
        extra={
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              className="size-4 accent-[var(--primary)]"
              checked={bajoStock}
              onChange={(event) => setBajoStock(event.target.checked)}
            />
            Solo bajo stock
          </label>
        }
      />

      <Tabs defaultValue="catalogo" mobileVariant="segmented">
        <TabsList>
          <TabsTrigger value="catalogo">Catálogo</TabsTrigger>
          {canReadMovements ? <TabsTrigger value="movimientos">Movimientos</TabsTrigger> : null}
        </TabsList>

        <TabsContent value="catalogo" className="pt-3">
          <StateView
            isLoading={products.isLoading}
            error={products.error}
            onRetry={() => void products.refetch()}
            isEmpty={(products.data?.length ?? 0) === 0}
            emptyTitle={bajoStock ? "Sin productos bajo stock" : "Catálogo vacío"}
            emptyDescription={
              bajoStock
                ? "Ningún producto está por debajo de su punto de reorden."
                : "Crea el primer producto para empezar a vender."
            }
            emptyAction={
              canManage
                ? {
                    label: "Nuevo producto",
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
              data={products.data ?? []}
              getRowId={(row) => row.id}
              searchKey="nombre"
              searchPlaceholder="Buscar por nombre…"
              filterColumn="categoria"
              filterLabel="Categoría"
              filterOptions={Object.entries(CATEGORIA_LABELS).map(([value, label]) => ({
                value,
                label,
              }))}
              onRowClick={(row) => {
                if (!canManage) return;
                setEditing(row);
                setFormOpen(true);
              }}
              emptyTitle="Sin coincidencias"
              emptyDescription="Ajusta la búsqueda o el filtro de categoría."
            />
          </StateView>
        </TabsContent>

        {canReadMovements ? (
          <TabsContent value="movimientos" className="pt-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Últimos movimientos</CardTitle>
              </CardHeader>
              <CardContent>
                <MovementsPanel
                  movements={movements.data ?? []}
                  isLoading={movements.isLoading}
                  error={movements.error}
                  onRetry={() => void movements.refetch()}
                />
              </CardContent>
            </Card>
          </TabsContent>
        ) : null}
      </Tabs>

      <ProductForm
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editing}
        suppliers={suppliers.data ?? []}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Desactivar producto"
        description={`${deleting?.nombre ?? "El producto"} dejará de aparecer en el catálogo y en el POS. El historial de ventas se conserva.`}
        confirmLabel="Desactivar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
