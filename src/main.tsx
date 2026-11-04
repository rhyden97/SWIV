import * as React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { AppProviders } from "@/app/providers";
import { router } from "@/app/router";
import { hydrateDemoControls } from "@/lib/demo-controls";
import "./styles/app.css";

async function bootstrap() {
  if (import.meta.env.VITE_DEMO_MODE !== "false") {
    const { worker } = await import("./mocks/browser");
    await worker.start({
      onUnhandledRequest: "bypass",
      quiet: true,
      serviceWorker: { url: "/mockServiceWorker.js" },
    });
  }

  hydrateDemoControls();

  const container = document.getElementById("root");
  if (!container) throw new Error("Falta #root en index.html");

  createRoot(container).render(
    <React.StrictMode>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </React.StrictMode>,
  );
}

void bootstrap();
