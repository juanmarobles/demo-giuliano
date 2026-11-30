import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig(({ command }) => ({
  // El build de producción usa la ruta del repositorio en GitHub Pages.
  // El servidor local sigue funcionando desde la raíz.
  base: process.env.VITE_BASE_PATH ?? (command === "build" ? "/demo-giuliano/" : "/"),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
