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
import { Switch } from "@/components/ui/switch";
import { NativeSelect } from "@/components/app/native-select";
import { toast } from "@/components/ui/toast";
import { isApiError } from "@/lib/api/error";
import {
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  roleSchema,
  userInputSchema,
  type User,
} from "@/lib/contracts";
import { useCreateUser, useUpdateUser } from "@/features/catalog/api";

type FormValues = z.output<typeof userInputSchema>;
type FormInput = z.input<typeof userInputSchema>;

export function UserForm({
  open,
  onOpenChange,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
}) {
  const create = useCreateUser();
  const update = useUpdateUser();
  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(userInputSchema),
    defaultValues: { nombre: "", email: "", rol: "ventas", activo: true },
  });
  const errors = form.formState.errors;
  const activo = form.watch("activo");
  const rol = form.watch("rol");

  React.useEffect(() => {
    if (!open) return;
    form.reset(
      user
        ? { nombre: user.nombre, email: user.email, rol: user.rol, activo: user.activo }
        : { nombre: "", email: "", rol: "ventas", activo: true },
    );
  }, [open, user, form]);

  const submit = form.handleSubmit(async (values) => {
    try {
      if (user) {
        await update.mutateAsync({ id: user.id, ...values });
        toast.success("Usuario actualizado");
      } else {
        await create.mutateAsync(values);
        toast.success("Usuario creado");
      }
      onOpenChange(false);
    } catch (error) {
      if (isApiError(error) && error.fieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          form.setError(field as keyof FormInput, { message });
        }
      }
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el usuario");
    }
  });

  const saving = create.isPending || update.isPending;

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{user ? "Editar usuario" : "Nuevo usuario"}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            En la demo el rol define la experiencia; en el Worker real también define los
            permisos del token.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="usuario-nombre">Nombre completo</FieldLabel>
              <Input id="usuario-nombre" {...form.register("nombre")} />
              <FieldError>{errors.nombre?.message}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="usuario-email">Correo</FieldLabel>
              <Input id="usuario-email" type="email" {...form.register("email")} />
              <FieldError>{errors.email?.message}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="usuario-rol">Rol</FieldLabel>
              <NativeSelect id="usuario-rol" {...form.register("rol")}>
                {roleSchema.options.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </NativeSelect>
              <p className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[rol ?? "ventas"]}</p>
              <FieldError>{errors.rol?.message}</FieldError>
            </Field>

            <div className="flex items-center justify-between rounded-md border-[length:var(--border-width)] border-border px-3 py-2">
              <div className="flex flex-col">
                <span className="text-sm text-foreground">Usuario activo</span>
                <span className="text-xs text-muted-foreground">
                  Los inactivos no pueden iniciar sesión ni recibir asignaciones.
                </span>
              </div>
              <Switch
                checked={Boolean(activo)}
                onCheckedChange={(checked) => form.setValue("activo", Boolean(checked))}
                aria-label="Usuario activo"
              />
            </div>
          </FieldGroup>

          <ResponsiveDialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : user ? "Guardar cambios" : "Crear usuario"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
