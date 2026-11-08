import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { StateView } from "@/components/app/state-view";

describe("StateView", () => {
  it("muestra el mensaje del error y el botón de reintento", () => {
    render(
      <StateView error={new Error("El servicio no responde")} onRetry={() => {}}>
        <p>contenido</p>
      </StateView>,
    );

    expect(screen.getByText("No se pudieron cargar los datos")).toBeInTheDocument();
    expect(screen.getByText("El servicio no responde")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reintentar/i })).toBeInTheDocument();
    expect(screen.queryByText("contenido")).not.toBeInTheDocument();
  });

  it("muestra el estado vacío con su descripción", () => {
    render(
      <StateView isEmpty emptyTitle="Sin ventas" emptyDescription="Aún no hay registros.">
        <p>contenido</p>
      </StateView>,
    );

    expect(screen.getByText("Sin ventas")).toBeInTheDocument();
    expect(screen.getByText("Aún no hay registros.")).toBeInTheDocument();
    expect(screen.queryByText("contenido")).not.toBeInTheDocument();
  });

  it("renderiza el contenido cuando hay datos", () => {
    render(
      <StateView>
        <p>contenido real</p>
      </StateView>,
    );

    expect(screen.getByText("contenido real")).toBeInTheDocument();
  });
});
