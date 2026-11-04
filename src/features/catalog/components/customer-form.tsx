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
import { customerInputSchema, type Customer } from "@/lib/contracts";
import { useCreateCustomer, useUpdateCustomer } from "@/features/catalog/api";

type FormValues = z.output<typeof customerInputSchema>;
type FormInput = z.input<typeof customerInputSchema>;

const DEFAULTS: FormValues = {
  nombre: "",
  telefono: "",
  email: "",
  direccion: "",
  activo: true,
};

export function CustomerForm({
  open,
  onOpenChange,
  customer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
}) {
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(customerInputSchema),
    defaultValues: DEFAULTS,
  });
  const errors = form.formState.errors;

  React.useEffect(() => {
    if (!open) return;
    form.reset(
      customer
        ? {
            nombre: customer.nombre,
            telefono: customer.telefono,
            email: customer.email,
            direccion: customer.direccion,
            activo: customer.activo,
          }
        : DEFAULTS,
    );
  }, [open, customer, form]);

  const submit = form.handleSubmit(async (values) => {
    try {
      if (customer) {
        await update.mutateAsync({ id: customer.id, ...values });
        toast.success("Cliente actualizado");
      } else {
        await create.mutateAsync(values);
        toast.success("Cliente creado");
      }
      onOpenChange(false);
    } catch (error) {
      if (isApiError(error) && error.fieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          form.setError(field as keyof FormInput, { message });
        }
      }
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el cliente");
    }
  });

  const saving = create.isPending || update.isPending;

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{customer ? "Editar cliente" : "Nuevo cliente"}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            El teléfono y el correo se validan antes de llegar al mock API.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="cliente-nombre">Nombre o razón social</FieldLabel>
              <Input id="cliente-nombre" {...form.register("nombre")} aria-invalid={Boolean(errors.nombre)} />
              <FieldError>{errors.nombre?.message}</FieldError>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="cliente-telefono">Teléfono</FieldLabel>
                <Input id="cliente-telefono" inputMode="tel" {...form.register("telefono")} />
                <FieldError>{errors.telefono?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="cliente-email">Correo</FieldLabel>
                <Input id="cliente-email" type="email" {...form.register("email")} />
                <FieldError>{errors.email?.message}</FieldError>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="cliente-direccion">Dirección</FieldLabel>
              <Input id="cliente-direccion" {...form.register("direccion")} />
              <FieldError>{errors.direccion?.message}</FieldError>
            </Field>
          </FieldGroup>

          <ResponsiveDialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : customer ? "Guardar cambios" : "Crear cliente"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
