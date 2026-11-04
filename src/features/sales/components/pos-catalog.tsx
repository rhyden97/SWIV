import { PlusIcon, SearchIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StateView } from "@/components/app/state-view";
import { ToneBadge } from "@/components/app/status-badge";
import { CATEGORIA_LABELS, categoriaSchema, type Product } from "@/lib/contracts";
import { formatCurrency, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface PosCatalogProps {
  products: Product[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  categoria: string;
  onCategoriaChange: (value: string) => void;
  cartQuantity: (productId: string) => number;
  onAdd: (product: Product) => void;
}

export function PosCatalog({
  products,
  isLoading,
  error,
  onRetry,
  query,
  onQueryChange,
  categoria,
  onCategoriaChange,
  cartQuantity,
  onAdd,
}: PosCatalogProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Buscar por nombre o SKU…"
            aria-label="Buscar producto"
            className="pl-8"
          />
        </div>
        <ToneBadge tone="neutral" className="w-fit shrink-0">
          {formatNumber(products.length)} resultados
        </ToneBadge>
      </div>

      <div className="scroll-x -mx-1 flex gap-1 px-1 pb-1">
        <button
          type="button"
          onClick={() => onCategoriaChange("")}
          aria-pressed={categoria === ""}
          className={cn(
            "shrink-0 rounded-full border-[length:var(--border-width)] px-3 py-1 text-xs transition-colors",
            categoria === ""
              ? "border-primary/40 bg-primary/10 text-foreground"
              : "border-border bg-background text-muted-foreground hover:bg-muted",
          )}
        >
          Todo
        </button>
        {categoriaSchema.options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onCategoriaChange(option)}
            aria-pressed={categoria === option}
            className={cn(
              "shrink-0 rounded-full border-[length:var(--border-width)] px-3 py-1 text-xs transition-colors",
              categoria === option
                ? "border-primary/40 bg-primary/10 text-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted",
            )}
          >
            {CATEGORIA_LABELS[option]}
          </button>
        ))}
      </div>

      <StateView
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        isEmpty={products.length === 0}
        emptyTitle="Sin productos"
        emptyDescription="No hay coincidencias con la búsqueda o la categoría."
      >
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const inCart = cartQuantity(product.id);
            const available = product.stockActual - inCart;
            const disabled = available <= 0;

            return (
              <li key={product.id}>
                <Card className="h-full gap-2 py-3">
                  <CardContent className="flex h-full flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-wide text-muted-foreground">
                        {product.sku}
                      </span>
                      <ToneBadge
                        tone={
                          product.stockActual === 0
                            ? "danger"
                            : available <= 0
                              ? "warning"
                              : "success"
                        }
                      >
                        {product.stockActual === 0
                          ? "Agotado"
                          : `${formatNumber(available)} disp.`}
                      </ToneBadge>
                    </div>

                    <p className="line-clamp-2 min-h-9 text-sm font-medium leading-snug text-foreground">
                      {product.nombre}
                    </p>

                    <div className="mt-auto flex items-end justify-between gap-2">
                      <span className="text-base font-semibold tabular-nums text-foreground">
                        {formatCurrency(product.precioVenta)}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant={disabled ? "outline" : "default"}
                        disabled={disabled}
                        onClick={() => onAdd(product)}
                        aria-label={`Agregar ${product.nombre}`}
                      >
                        <PlusIcon data-icon="inline-start" />
                        Agregar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      </StateView>
    </div>
  );
}
