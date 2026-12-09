import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  base: "/cotulenh/",
  // Avoid mixing C:, UNC and mapped-drive module IDs on shared Windows paths.
  resolve: { preserveSymlinks: true },
});
