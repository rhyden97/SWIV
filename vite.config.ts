import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    // Las rutas pesadas (reportes, pronósticos, PDF) se cargan por lazy import.
    // El chunk base incluye React, router, query y componentes de interfaz.
    chunkSizeWarningLimit: 900,
  },
});
