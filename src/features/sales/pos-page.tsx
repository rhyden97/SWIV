import * as React from "react";
import { useNavigate } from "react-router";
import { CheckCircle2Icon, ReceiptTextIcon, Trash2Icon } from "lucide-react";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { Button } from "@/components/ui/button";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { toast } from "@/components/ui/toast";
import { useProducts, useCustomers } from "@/features/catalog/api";
import { useCreateSale } from "@/features/sales/api";
import { isApiError } from "@/lib/api/error";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import type { PaymentMethod, Product, Sale } from "@/lib/contracts";
import { formatCurrency } from "@/lib/format";
import { PosCatalog } from "./components/pos-catalog";
import { PosCart, type CartLine } from "./components/pos-cart";
import { downloadReceipt } from "./receipt";

export default function PosPage() {
  const navigate = useNavigate();
  const [query, setQuery] = React.useState("");
  const [categoria, setCategoria] = React.useState("");
  const [lines, setLines] = React.useState<CartLine[]>([]);
  const [customerId, setCustomerId] = React.useState("");
  const [metodo, setMetodo] = React.useState<PaymentMethod>("efectivo");
  const [error, setError] = React.useState<string | null>(null);
  const [receipt, setReceipt] = React.useState<Sale | null>(null);

  const deferredQuery = useDebouncedValue(query, 250);
  const products = useProducts({ q: deferredQuery, categoria });
  const customers = useCustomers();
  const create = useCreateSale();

  const cartQuantity = (productId: string) =>
    lines.find((line) => line.product.id === productId)?.cantidad ?? 0;

  const add = (product: Product) => {
    setError(null);
    setLines((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        if (existing.cantidad >= product.stockActual) {
          toast.warning(`Solo hay ${product.stockActual} unidades de ${product.nombre}`);
          return current;
        }
        return current.map((line) =>
          line.product.id === product.id
            ? { ...line, cantidad: line.cantidad + 1 }
            : line,
        );
      }
      return [...current, { product, cantidad: 1 }];
    });
  };

  const changeQuantity = (productId: string, delta: number) => {
    setLines((current) =>
      current
        .map((line) => {
          if (line.product.id !== productId) return line;
          const next = Math.min(line.product.stockActual, line.cantidad + delta);
          return { ...line, cantidad: next };
        })
        .filter((line) => line.cantidad > 0),
    );
  };

  const remove = (productId: string) => {
    setLines((current) => current.filter((line) => line.product.id !== productId));
  };

  const clear = () => {
    setLines([]);
    setError(null);
  };

  const submit = async () => {
    setError(null);
    try {
      const sale = await create.mutateAsync({
        clienteId: customerId,
        metodoPago: metodo,
        items: lines.map((line) => ({
          productoId: line.product.id,
          cantidad: line.cantidad,
        })),
      });
      setReceipt(sale);
      setLines([]);
      setCustomerId("");
      toast.success(`Venta ${sale.folio} registrada`);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "No se pudo registrar la venta";
      setError(message);
      if (isApiError(caught) && caught.status === 409) {
        toast.error("Stock insuficiente", { description: message });
      }
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Punto de venta"
        description="Catálogo en vivo, carrito y descuento de stock en la misma operación."
        badge={<span className="eyebrow">mostrador</span>}
        secondaryActions={[
          {
            id: "historial",
            label: "Historial",
            icon: ReceiptTextIcon,
            variant: "outline",
            onClick: () => navigate("/dashboard/ventas"),
          },
        ]}
      />

      <div className="grid gap-[var(--space-section)] lg:grid-cols-[minmax(0,1.55fr)_minmax(20rem,1fr)]">
        <PosCatalog
          products={products.data ?? []}
          isLoading={products.isLoading}
          error={products.error}
          onRetry={() => void products.refetch()}
          query={query}
          onQueryChange={setQuery}
          categoria={categoria}
          onCategoriaChange={setCategoria}
          cartQuantity={cartQuantity}
          onAdd={add}
        />

        <PosCart
          lines={lines}
          customers={customers.data ?? []}
          customerId={customerId}
          onCustomerChange={setCustomerId}
          metodo={metodo}
          onMetodoChange={setMetodo}
          onChangeQuantity={changeQuantity}
          onRemove={remove}
          onClear={clear}
          onSubmit={() => void submit()}
          pending={create.isPending}
          error={error}
        />
      </div>

      <ResponsiveDialog
        open={Boolean(receipt)}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
      >
        <ResponsiveDialogContent className="sm:max-w-md">
          <ResponsiveDialogHeader>
            <div className="mb-1 grid size-9 place-items-center rounded-full border-[length:var(--border-width)] border-success/30 bg-success/10 text-success">
              <CheckCircle2Icon className="size-5" aria-hidden="true" />
            </div>
            <ResponsiveDialogTitle>Venta registrada</ResponsiveDialogTitle>
            <ResponsiveDialogDescription>
              {receipt
                ? `${receipt.folio} · ${receipt.clienteNombre} · ${formatCurrency(receipt.total)}`
                : null}
            </ResponsiveDialogDescription>
          </ResponsiveDialogHeader>

          <ResponsiveDialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (receipt) downloadReceipt(receipt);
              }}
            >
              Descargar PDF
            </Button>
            <Button
              onClick={() => {
                setReceipt(null);
              }}
            >
              Nueva venta
            </Button>
          </ResponsiveDialogFooter>
        </ResponsiveDialogContent>
      </ResponsiveDialog>

      {lines.length > 0 ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Trash2Icon className="size-3.5" aria-hidden="true" />
          El stock se descuenta al confirmar, no al agregar al carrito.
        </p>
      ) : null}
    </div>
  );
}
