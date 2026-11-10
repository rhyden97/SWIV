import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/app/native-select";
import { toast } from "@/components/ui/toast";
import { isApiError } from "@/lib/api/error";
import {
  CATEGORIA_LABELS,
  categoriaSchema,
  productInputSchema,
  type Product,
  type Supplier,
} from "@/lib/contracts";
import { useCreateProduct, useUpdateProduct } from "@/features/catalog/api";

type FormValues = z.output<typeof productInputSchema>;
type FormInput = z.input<typeof productInputSchema>;

const DEFAULTS: FormValues = {
  nombre: "",
  descripcion: "",
  sku: "",
  categoria: "herramientas",
  stockActual: 0,
  stockMinimo: 4,
  precioVenta: 0,
  costoUnitario: 0,
  proveedorId: null,
  clasificacionAbc: "C",
  puntoReorden: 8,
  eoq: 20,
  ubicacion: "",
  unidadMedida: "unidad",
  activo: true,
};

export interface ProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  suppliers: Supplier[];
}

export function ProductForm({ open, onOpenChange, product, suppliers }: ProductFormProps) {
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const isEdit = Boolean(product);

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(productInputSchema),
    defaultValues: DEFAULTS,
  });

  React.useEffect(() => {
    if (!open) return;
    form.reset(
      product
        ? {
            nombre: product.nombre,
            descripcion: product.descripcion,
            sku: product.sku,
            categoria: product.categoria,
            stockActual: product.stockActual,
            stockMinimo: product.stockMinimo,
            precioVenta: product.precioVenta,
            costoUnitario: product.costoUnitario,
            proveedorId: product.proveedorId,
            clasificacionAbc: product.clasificacionAbc,
            puntoReorden: product.puntoReorden,
            eoq: product.eoq,
            ubicacion: product.ubicacion,
            unidadMedida: product.unidadMedida,
            activo: product.activo,
          }
        : DEFAULTS,
    );
  }, [open, product, form]);

  const errors = form.formState.errors;

  const handleApiError = (error: unknown) => {
    if (isApiError(error) && error.fieldErrors) {
      for (const [field, message] of Object.entries(error.fieldErrors)) {
        form.setError(field as keyof FormInput, { message });
      }
    }
    toast.error(error instanceof Error ? error.message : "No se pudo guardar el producto");
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (product) {
        await update.mutateAsync({ id: product.id, ...values });
        toast.success("Producto actualizado");
      } else {
        await create.mutateAsync(values);
        toast.success("Producto creado");
      }
      onOpenChange(false);
    } catch (error) {
      handleApiError(error);
    }
  });

  const saving = create.isPending || update.isPending;

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-2xl">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>
            {isEdit ? "Editar producto" : "Nuevo producto"}
          </ResponsiveDialogTitle>
        </ResponsiveDialogHeader>

        <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-col">
          <div className="max-h-[62vh] overflow-y-auto py-1">
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
                  <Input id="nombre" {...form.register("nombre")} aria-invalid={Boolean(errors.nombre)} />
                  <FieldError>{errors.nombre?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="sku">SKU</FieldLabel>
                  <Input
                    id="sku"
                    className="font-mono uppercase"
                    {...form.register("sku", {
                      setValueAs: (value: string) => value.toUpperCase().trim(),
                    })}
                    aria-invalid={Boolean(errors.sku)}
                  />
                  <FieldError>{errors.sku?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="categoria">Categoría</FieldLabel>
                  <NativeSelect id="categoria" {...form.register("categoria")}>
                    {categoriaSchema.options.map((option) => (
                      <option key={option} value={option}>
                        {CATEGORIA_LABELS[option]}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError>{errors.categoria?.message}</FieldError>
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="descripcion">Descripción</FieldLabel>
                  <Textarea id="descripcion" rows={2} {...form.register("descripcion")} />
                  <FieldError>{errors.descripcion?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="stockActual">Stock actual</FieldLabel>
                  <Input id="stockActual" type="number" min={0} {...form.register("stockActual", { valueAsNumber: true })} />
                  <FieldError>{errors.stockActual?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="stockMinimo">Stock mínimo</FieldLabel>
                  <Input id="stockMinimo" type="number" min={0} {...form.register("stockMinimo", { valueAsNumber: true })} />
                  <FieldError>{errors.stockMinimo?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="puntoReorden">Punto de reorden</FieldLabel>
                  <Input id="puntoReorden" type="number" min={0} {...form.register("puntoReorden", { valueAsNumber: true })} />
                  <FieldError>{errors.puntoReorden?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="eoq">EOQ</FieldLabel>
                  <Input id="eoq" type="number" min={0} {...form.register("eoq", { valueAsNumber: true })} />
                  <FieldError>{errors.eoq?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="precioVenta">Precio de venta (BOB)</FieldLabel>
                  <Input id="precioVenta" type="number" step="0.01" min={0} {...form.register("precioVenta", { valueAsNumber: true })} />
                  <FieldError>{errors.precioVenta?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="costoUnitario">Costo unitario (BOB)</FieldLabel>
                  <Input id="costoUnitario" type="number" step="0.01" min={0} {...form.register("costoUnitario", { valueAsNumber: true })} />
                  <FieldError>{errors.costoUnitario?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="proveedorId">Proveedor</FieldLabel>
                  <NativeSelect id="proveedorId" {...form.register("proveedorId", { setValueAs: (value: string) => value || null })}>
                    <option value="">Sin proveedor asignado</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.nombre}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError>{errors.proveedorId?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="ubicacion">Ubicación</FieldLabel>
                  <Input id="ubicacion" className="font-mono" placeholder="A-01" {...form.register("ubicacion")} />
                  <FieldError>{errors.ubicacion?.message}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="clasificacionAbc">Clasificación ABC</FieldLabel>
                  <NativeSelect id="clasificacionAbc" {...form.register("clasificacionAbc")}>
                    <option value="A">A · alto valor</option>
                    <option value="B">B · rotación media</option>
                    <option value="C">C · bajo valor</option>
                  </NativeSelect>
                </Field>

                <Field>
                  <FieldLabel htmlFor="unidadMedida">Unidad</FieldLabel>
                  <NativeSelect id="unidadMedida" {...form.register("unidadMedida")}>
                    <option value="unidad">Unidad</option>
                    <option value="litro">Litro</option>
                    <option value="kg">Kilogramo</option>
                    <option value="metro">Metro</option>
                    <option value="rollo">Rollo</option>
                    <option value="bolsa">Bolsa</option>
                    <option value="caja">Caja</option>
                    <option value="par">Par</option>
                    <option value="juego">Juego</option>
                  </NativeSelect>
                </Field>
              </div>
            </FieldGroup>
          </div>

          <ResponsiveDialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear producto"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
