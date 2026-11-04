import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { isApiError } from "@/lib/api/error";
import { supplierInputSchema, type Supplier } from "@/lib/contracts";
import { useCreateSupplier, useUpdateSupplier } from "@/features/catalog/api";

type FormValues = z.output<typeof supplierInputSchema>;
type FormInput = z.input<typeof supplierInputSchema>;

const DEFAULTS: FormValues = {
  nombre: "",
  contacto: "",
  telefono: "",
  email: "",
  direccion: "",
  leadTimeDias: 7,
  activo: true,
};

export function SupplierForm({
  open,
  onOpenChange,
  supplier,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier?: Supplier | null;
}) {
  const create = useCreateSupplier();
  const update = useUpdateSupplier();
  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(supplierInputSchema),
    defaultValues: DEFAULTS,
  });
  const errors = form.formState.errors;

  React.useEffect(() => {
    if (!open) return;
    form.reset(
      supplier
        ? {
            nombre: supplier.nombre,
            contacto: supplier.contacto,
            telefono: supplier.telefono,
            email: supplier.email,
            direccion: supplier.direccion,
            leadTimeDias: supplier.leadTimeDias,
            activo: supplier.activo,
          }
        : DEFAULTS,
    );
  }, [open, supplier, form]);

  const submit = form.handleSubmit(async (values) => {
    try {
      if (supplier) {
        await update.mutateAsync({ id: supplier.id, ...values });
        toast.success("Proveedor actualizado");
      } else {
        await create.mutateAsync(values);
        toast.success("Proveedor creado");
      }
      onOpenChange(false);
    } catch (error) {
      if (isApiError(error) && error.fieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          form.setError(field as keyof FormInput, { message });
        }
      }
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el proveedor");
    }
  });

  const saving = create.isPending || update.isPending;

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>
            {supplier ? "Editar proveedor" : "Nuevo proveedor"}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            El tiempo de entrega alimenta la fecha sugerida de las órdenes de compra.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="proveedor-nombre">Razón social</FieldLabel>
              <Input id="proveedor-nombre" {...form.register("nombre")} />
              <FieldError>{errors.nombre?.message}</FieldError>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="proveedor-contacto">Contacto</FieldLabel>
                <Input id="proveedor-contacto" {...form.register("contacto")} />
                <FieldError>{errors.contacto?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="proveedor-telefono">Teléfono</FieldLabel>
                <Input id="proveedor-telefono" inputMode="tel" {...form.register("telefono")} />
                <FieldError>{errors.telefono?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="proveedor-email">Correo</FieldLabel>
                <Input id="proveedor-email" type="email" {...form.register("email")} />
                <FieldError>{errors.email?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="proveedor-lead">Entrega (días)</FieldLabel>
                <Input
                  id="proveedor-lead"
                  type="number"
                  min={1}
                  max={90}
                  {...form.register("leadTimeDias", { valueAsNumber: true })}
                />
                <FieldError>{errors.leadTimeDias?.message}</FieldError>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="proveedor-direccion">Dirección</FieldLabel>
              <Input id="proveedor-direccion" {...form.register("direccion")} />
              <FieldError>{errors.direccion?.message}</FieldError>
            </Field>
          </FieldGroup>

          <ResponsiveDialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : supplier ? "Guardar cambios" : "Crear proveedor"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
