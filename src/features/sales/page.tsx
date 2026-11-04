import * as React from "react";
import { useNavigate } from "react-router";
import { EyeIcon, PlusIcon, ReceiptTextIcon } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { DataTable, DataTableColumnHeader, dataTableFeatures } from "@/components/blocks/dashboard/data-table";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { StateView } from "@/components/app/state-view";
import { ToneBadge } from "@/components/app/status-badge";
import { useSales } from "@/features/sales/api";
import { useAuth } from "@/lib/auth/auth-context";
import { canWrite } from "@/lib/permissions";
import {
  PAYMENT_LABELS,
  type PaymentMethod,
  type Sale,
} from "@/lib/contracts";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { downloadReceipt } from "./receipt";

const columnHelper = createColumnHelper<typeof dataTableFeatures, Sale>();

const METHOD_TONE: Record<PaymentMethod, "neutral" | "info" | "success" | "warning"> = {
  efectivo: "success",
  tarjeta: "info",
  qr: "info",
  credito: "warning",
};

export default function SalesPage() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const [detalle, setDetalle] = React.useState<Sale | null>(null);
  const sales = useSales();

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("folio", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Folio" />,
          cell: ({ getValue }) => (
            <span className="font-mono text-xs text-foreground">{getValue()}</span>
          ),
        }),
        columnHelper.accessor("fecha", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Fecha" />,
          cell: ({ getValue }) => (
            <span className="text-xs tabular-nums text-muted-foreground">
              {formatDateTime(getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("clienteNombre", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Cliente" />,
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm text-foreground">{row.original.clienteNombre}</span>
              <span className="text-xs text-muted-foreground">
                {formatNumber(row.original.items.length)} línea
                {row.original.items.length === 1 ? "" : "s"}
              </span>
            </div>
          ),
        }),
        columnHelper.accessor("metodoPago", {
          header: "Pago",
          filterFn: "equalsString",
          cell: ({ getValue }) => (
            <ToneBadge tone={METHOD_TONE[getValue()]}>{PAYMENT_LABELS[getValue()]}</ToneBadge>
          ),
        }),
        columnHelper.accessor("usuarioNombre", {
          header: "Vendedor",
          cell: ({ getValue }) => (
            <span className="text-xs text-muted-foreground">{getValue()}</span>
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
        columnHelper.display({
          id: "actions",
          header: "",
          cell: ({ row }) => (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Ver venta ${row.original.folio}`}
              onClick={() => setDetalle(row.original)}
            >
              <EyeIcon />
            </Button>
          ),
        }),
      ]),
    [],
  );

  return (
    <div className="page">
      <PageHeader
        title="Ventas"
        description="Historial de mostrador con folio, método de pago y comprobante."
        primaryAction={
          canWrite(role, "ventas")
            ? {
                id: "nueva",
                label: "Nueva venta",
                icon: PlusIcon,
                onClick: () => navigate("/dashboard/ventas/nueva"),
              }
            : undefined
        }
      />

      <StateView
        isLoading={sales.isLoading}
        error={sales.error}
        onRetry={() => void sales.refetch()}
        isEmpty={(sales.data?.length ?? 0) === 0}
        emptyTitle="Sin ventas registradas"
        emptyDescription="El historial se llenará al confirmar ventas desde el punto de venta."
      >
        <DataTable
          columns={columns}
          data={sales.data ?? []}
          getRowId={(row) => row.id}
          searchKey="clienteNombre"
          searchPlaceholder="Buscar por cliente…"
          filterColumn="metodoPago"
          filterLabel="Método de pago"
          filterOptions={Object.entries(PAYMENT_LABELS).map(([value, label]) => ({
            value,
            label,
          }))}
          onRowClick={(row) => setDetalle(row)}
          emptyTitle="Sin coincidencias"
          emptyDescription="Prueba con otro cliente o método de pago."
        />
      </StateView>

      <ResponsiveDialog open={Boolean(detalle)} onOpenChange={(open) => !open && setDetalle(null)}>
        <ResponsiveDialogContent className="sm:max-w-lg">
          <ResponsiveDialogHeader>
            <ResponsiveDialogTitle className="flex items-center gap-2">
              <ReceiptTextIcon className="size-4 text-primary" aria-hidden="true" />
              Venta {detalle?.folio}
            </ResponsiveDialogTitle>
            <ResponsiveDialogDescription>
              {detalle ? `${detalle.clienteNombre} · ${formatDateTime(detalle.fecha)}` : null}
            </ResponsiveDialogDescription>
          </ResponsiveDialogHeader>

          {detalle ? (
            <div className="flex flex-col gap-3">
              <ul className="flex flex-col">
                {detalle.items.map((item, index) => (
                  <li
                    key={item.productoId}
                    className={`flex items-start justify-between gap-3 py-2 ${
                      index > 0 ? "border-t-[length:var(--border-width)] border-border" : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm text-foreground">{item.nombre}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {item.sku} · {item.cantidad} × {formatCurrency(item.precioUnitario)}
                      </span>
                    </div>
                    <span className="text-sm tabular-nums text-foreground">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Pago: {PAYMENT_LABELS[detalle.metodoPago]}
                </span>
                <span className="text-lg font-semibold tabular-nums text-foreground">
                  {formatCurrency(detalle.total)}
                </span>
              </div>

              <Button variant="outline" onClick={() => downloadReceipt(detalle)}>
                Descargar comprobante PDF
              </Button>
            </div>
          ) : null}
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </div>
  );
}
