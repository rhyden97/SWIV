import * as React from "react";
import { PackageCheckIcon } from "lucide-react";

import { PageHeader } from "@/components/blocks/responsive/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { NativeSelect } from "@/components/app/native-select";
import { StateView } from "@/components/app/state-view";
import { PurchaseStatusBadge } from "@/components/app/status-badge";
import { toast } from "@/components/ui/toast";
import { usePurchases, useReceivePurchase } from "@/features/purchasing/api";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

export default function ReceptionPage() {
  const orders = usePurchases();
  const receive = useReceivePurchase();

  const [selectedId, setSelectedId] = React.useState("");
  const [quantities, setQuantities] = React.useState<Record<string, number>>({});
  const [error, setError] = React.useState<string | null>(null);

  const receivable = (orders.data ?? []).filter(
    (order) => order.estado === "borrador" || order.estado === "enviada" || order.estado === "en_transito",
  );

  const order = receivable.find((item) => item.id === selectedId) ?? null;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setError(null);
    const target = receivable.find((item) => item.id === id);
    if (!target) {
      setQuantities({});
      return;
    }
    setQuantities(
      Object.fromEntries(
        target.items.map((item) => [item.productoId, item.cantidad - item.recibido]),
      ),
    );
  };

  const submit = async () => {
    if (!order) return;
    setError(null);

    const items = Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([productoId, cantidad]) => ({ productoId, cantidad }));

    if (items.length === 0) {
      setError("Indica al menos una cantidad a recibir.");
      return;
    }

    try {
      const updated = await receive.mutateAsync({ id: order.id, input: { items } });
      toast.success(
        updated.estado === "recibida"
          ? `${updated.folio} recibida por completo`
          : `${updated.folio} con recepción parcial`,
      );
      setSelectedId("");
      setQuantities({});
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo registrar la recepción");
    }
  };

  const totalToReceive = Object.values(quantities).reduce((sum, value) => sum + value, 0);

  return (
    <div className="page">
      <PageHeader
        title="Recepción de mercadería"
        description="Recibe total o parcialmente. Cada unidad actualiza stock, costo y movimiento."
      />

      <StateView
        isLoading={orders.isLoading}
        error={orders.error}
        onRetry={() => void orders.refetch()}
      >
        <div className="data-grid data-grid--split">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Orden a recibir</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <NativeSelect
                aria-label="Orden de compra"
                value={selectedId}
                onChange={(event) => handleSelect(event.target.value)}
              >
                <option value="">Selecciona una orden abierta…</option>
                {receivable.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.folio} · {item.proveedorNombre} · {formatCurrency(item.total)}
                  </option>
                ))}
              </NativeSelect>

              {receivable.length === 0 ? (
                <p className="rounded-md border-[length:var(--border-width)] border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
                  No hay órdenes abiertas. Crea una orden o márcala como enviada desde el
                  tablero de compras.
                </p>
              ) : null}

              {order ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">{order.folio}</span>
                      <PurchaseStatusBadge status={order.estado} />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      entrega {formatDate(order.entregaEstimada)}
                    </span>
                  </div>

                  <ul className="flex flex-col">
                    {order.items.map((item, index) => {
                      const pending = item.cantidad - item.recibido;
                      return (
                        <li
                          key={item.productoId}
                          className={`grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_6rem_6rem] sm:items-center ${
                            index > 0 ? "border-t-[length:var(--border-width)] border-border" : ""
                          }`}
                        >
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate text-sm text-foreground">{item.nombre}</span>
                            <span className="font-mono text-[11px] text-muted-foreground">
                              {item.sku} · pedido {formatNumber(item.cantidad)} · recibido{" "}
                              {formatNumber(item.recibido)}
                            </span>
                          </div>

                          <span className="text-xs text-muted-foreground">
                            pendiente {formatNumber(pending)}
                          </span>

                          <Input
                            type="number"
                            min={0}
                            max={pending}
                            aria-label={`Cantidad a recibir de ${item.nombre}`}
                            value={quantities[item.productoId] ?? 0}
                            onChange={(event) =>
                              setQuantities((current) => ({
                                ...current,
                                [item.productoId]: Math.min(
                                  pending,
                                  Math.max(0, Number(event.target.value) || 0),
                                ),
                              }))
                            }
                          />
                        </li>
                      );
                    })}
                  </ul>

                  {error ? (
                    <Alert variant="destructive">
                      <AlertTitle>No se pudo recibir</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                      {formatNumber(totalToReceive)} unidades seleccionadas
                    </span>
                    <Button
                      onClick={() => void submit()}
                      disabled={receive.isPending || totalToReceive === 0}
                    >
                      <PackageCheckIcon data-icon="inline-start" />
                      {receive.isPending ? "Registrando…" : "Registrar recepción"}
                    </Button>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Qué cambia al recibir</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
              <p>El stock sube por la cantidad recibida, no por la pedida.</p>
              <p>El costo unitario del producto se actualiza con el de la orden.</p>
              <p>Se registra un movimiento de inventario con folio de la orden.</p>
              <p>
                La orden pasa a <strong className="text-foreground">recibida</strong> solo
                cuando todas las líneas están completas; si no, queda en tránsito.
              </p>
              <div className="hairline pt-3 font-mono text-xs">
                POST /api/ordenes/:id/recibir
              </div>
            </CardContent>
          </Card>
        </div>
      </StateView>
    </div>
  );
}
