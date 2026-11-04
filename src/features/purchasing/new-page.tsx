import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowLeftIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { NativeSelect } from "@/components/app/native-select";
import { StateView } from "@/components/app/state-view";
import { toast } from "@/components/ui/toast";
import { useSuppliers, useProducts } from "@/features/catalog/api";
import { useCreatePurchase } from "@/features/purchasing/api";
import { isApiError } from "@/lib/api/error";
import { purchaseInputSchema, type Supplier } from "@/lib/contracts";
import { addDays, formatCurrency, formatNumber, toIsoDate } from "@/lib/format";

interface Line {
  key: string;
  productoId: string;
  cantidad: number;
  costoUnitario: number;
}

function newLine(): Line {
  return { key: crypto.randomUUID(), productoId: "", cantidad: 1, costoUnitario: 0 };
}

export default function NewPurchasePage() {
  const navigate = useNavigate();
  const suppliers = useSuppliers();
  const products = useProducts();
  const create = useCreatePurchase();

  const [proveedorId, setProveedorId] = React.useState("");
  const [entrega, setEntrega] = React.useState(toIsoDate(addDays(new Date(), 7)));
  const [notas, setNotas] = React.useState("");
  const [lines, setLines] = React.useState<Line[]>([newLine()]);
  const [error, setError] = React.useState<string | null>(null);

  const productMap = React.useMemo(
    () => new Map((products.data ?? []).map((product) => [product.id, product])),
    [products.data],
  );

  const total = lines.reduce((sum, line) => sum + line.cantidad * line.costoUnitario, 0);

  const updateLine = (key: string, patch: Partial<Line>) => {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...patch } : line)),
    );
  };

  const handleProduct = (key: string, productoId: string) => {
    const product = productMap.get(productoId);
    updateLine(key, {
      productoId,
      costoUnitario: product ? product.costoUnitario : 0,
    });
  };

  const submit = async () => {
    setError(null);

    const candidate = {
      proveedorId,
      entregaEstimada: entrega,
      notas,
      items: lines
        .filter((line) => line.productoId)
        .map((line) => ({
          productoId: line.productoId,
          cantidad: line.cantidad,
          costoUnitario: line.costoUnitario,
        })),
    };

    const parsed = purchaseInputSchema.safeParse(candidate);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisa los datos de la orden.");
      return;
    }

    try {
      const order = await create.mutateAsync(parsed.data);
      toast.success(`Orden ${order.folio} creada como borrador`);
      navigate("/dashboard/compras");
    } catch (caught) {
      setError(
        isApiError(caught) || caught instanceof Error
          ? caught.message
          : "No se pudo crear la orden",
      );
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Nueva orden de compra"
        description="La orden nace en borrador; el stock solo cambia al recibirla."
        secondaryActions={[
          {
            id: "volver",
            label: "Volver",
            icon: ArrowLeftIcon,
            variant: "outline",
            onClick: () => navigate("/dashboard/compras"),
          },
        ]}
      />

      <StateView
        isLoading={suppliers.isLoading || products.isLoading}
        error={suppliers.error ?? products.error}
        onRetry={() => {
          void suppliers.refetch();
          void products.refetch();
        }}
      >
        <div className="data-grid data-grid--split">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Líneas de la orden</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {lines.map((line, index) => {
                const product = productMap.get(line.productoId);
                return (
                  <div
                    key={line.key}
                    className="grid gap-2 rounded-md border-[length:var(--border-width)] border-border p-2.5 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_auto] sm:items-end"
                  >
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`producto-${line.key}`}
                        className="text-xs text-muted-foreground"
                      >
                        Producto {index + 1}
                      </label>
                      <NativeSelect
                        id={`producto-${line.key}`}
                        value={line.productoId}
                        onChange={(event) => handleProduct(line.key, event.target.value)}
                      >
                        <option value="">Selecciona un producto…</option>
                        {(products.data ?? []).map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.sku} · {item.nombre}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor={`cantidad-${line.key}`} className="text-xs text-muted-foreground">
                        Cantidad
                      </label>
                      <Input
                        id={`cantidad-${line.key}`}
                        type="number"
                        min={1}
                        max={9999}
                        value={line.cantidad}
                        onChange={(event) =>
                          updateLine(line.key, {
                            cantidad: Math.max(1, Number(event.target.value) || 1),
                          })
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor={`costo-${line.key}`} className="text-xs text-muted-foreground">
                        Costo unit.
                      </label>
                      <Input
                        id={`costo-${line.key}`}
                        type="number"
                        min={0}
                        step="0.01"
                        value={line.costoUnitario}
                        onChange={(event) =>
                          updateLine(line.key, {
                            costoUnitario: Math.max(0, Number(event.target.value) || 0),
                          })
                        }
                      />
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Quitar línea"
                      disabled={lines.length === 1}
                      onClick={() =>
                        setLines((current) => current.filter((item) => item.key !== line.key))
                      }
                    >
                      <Trash2Icon />
                    </Button>

                    {product ? (
                      <p className="text-xs text-muted-foreground sm:col-span-4">
                        Stock actual {formatNumber(product.stockActual)} · punto de reorden{" "}
                        {formatNumber(product.puntoReorden)} · sugerido:{" "}
                        {formatNumber(Math.max(product.eoq, product.puntoReorden - product.stockActual))} u.
                      </p>
                    ) : null}
                  </div>
                );
              })}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => setLines((current) => [...current, newLine()])}
              >
                <PlusIcon data-icon="inline-start" />
                Agregar línea
              </Button>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-[var(--space-section)]">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Datos de la orden</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="proveedor" className="text-xs text-muted-foreground">
                    Proveedor
                  </label>
                  <NativeSelect
                    id="proveedor"
                    value={proveedorId}
                    onChange={(event) => setProveedorId(event.target.value)}
                  >
                    <option value="">Selecciona un proveedor…</option>
                    {(suppliers.data ?? []).map((supplier: Supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.nombre} · {supplier.leadTimeDias} d
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="entrega" className="text-xs text-muted-foreground">
                    Entrega estimada
                  </label>
                  <Input
                    id="entrega"
                    type="date"
                    value={entrega}
                    onChange={(event) => setEntrega(event.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="notas" className="text-xs text-muted-foreground">
                    Notas
                  </label>
                  <Textarea
                    id="notas"
                    rows={3}
                    value={notas}
                    onChange={(event) => setNotas(event.target.value)}
                    placeholder="Reposición de stock mínimo…"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total estimado</span>
                  <span className="text-xl font-semibold tabular-nums text-foreground">
                    {formatCurrency(total)}
                  </span>
                </div>

                {error ? (
                  <Alert variant="destructive">
                    <AlertTitle>No se pudo crear la orden</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : null}

                <Button
                  type="button"
                  onClick={() => void submit()}
                  disabled={create.isPending}
                  className="w-full"
                >
                  {create.isPending ? "Creando…" : "Crear orden en borrador"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </StateView>
    </div>
  );
}
