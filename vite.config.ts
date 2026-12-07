import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/bozhena_himik/",
  build: { chunkSizeWarningLimit: 1500 },
});
