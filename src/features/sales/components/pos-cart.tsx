import { AlertCircleIcon, MinusIcon, PlusIcon, ShoppingCartIcon, Trash2Icon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { NativeSelect } from "@/components/app/native-select";
import { PAYMENT_LABELS, type Customer, type PaymentMethod, type Product } from "@/lib/contracts";
import { formatCurrency, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface CartLine {
  product: Product;
  cantidad: number;
}

const METHODS = Object.keys(PAYMENT_LABELS) as PaymentMethod[];

export function PosCart({
  lines,
  customers,
  customerId,
  onCustomerChange,
  metodo,
  onMetodoChange,
  onChangeQuantity,
  onRemove,
  onClear,
  onSubmit,
  pending,
  error,
}: {
  lines: CartLine[];
  customers: Customer[];
  customerId: string;
  onCustomerChange: (value: string) => void;
  metodo: PaymentMethod;
  onMetodoChange: (value: PaymentMethod) => void;
  onChangeQuantity: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  pending: boolean;
  error: string | null;
}) {
  const total = lines.reduce(
    (sum, line) => sum + line.product.precioVenta * line.cantidad,
    0,
  );
  const itemCount = lines.reduce((sum, line) => sum + line.cantidad, 0);
  const ready = lines.length > 0 && Boolean(customerId) && !pending;

  return (
    <Card className="lg:sticky lg:top-[var(--space-section)]">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ShoppingCartIcon className="size-4 text-primary" aria-hidden="true" />
          Carrito
        </CardTitle>
        {lines.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={onClear} disabled={pending}>
            Vaciar
          </Button>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pos-cliente" className="text-xs font-medium text-foreground">
            Cliente
          </label>
          <NativeSelect
            id="pos-cliente"
            value={customerId}
            onChange={(event) => onCustomerChange(event.target.value)}
          >
            <option value="">Selecciona un cliente…</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.nombre}
              </option>
            ))}
          </NativeSelect>
        </div>

        {lines.length === 0 ? (
          <div className="rounded-md border-[length:var(--border-width)] border-dashed border-border px-3 py-8 text-center">
            <p className="text-sm text-muted-foreground">
              Agrega productos del catálogo para iniciar la venta.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col">
            {lines.map((line, index) => (
              <li
                key={line.product.id}
                className={cn(
                  "flex flex-col gap-2 py-2.5",
                  index > 0 && "border-t-[length:var(--border-width)] border-border",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm text-foreground">{line.product.nombre}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {line.product.sku} · {formatCurrency(line.product.precioVenta)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Quitar ${line.product.nombre}`}
                    onClick={() => onRemove(line.product.id)}
                    disabled={pending}
                  >
                    <Trash2Icon />
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label="Restar una unidad"
                      onClick={() => onChangeQuantity(line.product.id, -1)}
                      disabled={pending}
                    >
                      <MinusIcon />
                    </Button>
                    <span className="w-8 text-center text-sm tabular-nums text-foreground">
                      {formatNumber(line.cantidad)}
                    </span>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label="Sumar una unidad"
                      onClick={() => onChangeQuantity(line.product.id, 1)}
                      disabled={pending || line.cantidad >= line.product.stockActual}
                    >
                      <PlusIcon />
                    </Button>
                  </div>
                  <span className="text-sm font-medium tabular-nums text-foreground">
                    {formatCurrency(line.product.precioVenta * line.cantidad)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Separator />

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1 text-xs font-medium text-foreground">Método de pago</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {METHODS.map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => onMetodoChange(method)}
                aria-pressed={metodo === method}
                className={cn(
                  "rounded-md border-[length:var(--border-width)] px-2 py-2 text-xs transition-colors",
                  metodo === method
                    ? "border-primary/50 bg-primary/8 text-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted",
                )}
              >
                {PAYMENT_LABELS[method]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex items-end justify-between gap-2">
          <div className="flex flex-col">
            <span className="eyebrow">{formatNumber(itemCount)} unidades</span>
            <span className="text-2xl font-semibold tabular-nums text-foreground">
              {formatCurrency(total)}
            </span>
          </div>
        </div>

        {error ? (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <Button type="button" onClick={onSubmit} disabled={!ready} className="w-full">
          {pending ? "Registrando venta…" : "Confirmar venta"}
        </Button>
      </CardContent>
    </Card>
  );
}
