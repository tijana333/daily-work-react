import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Preserve the browser Origin for the backend's CSRF check.
export default defineConfig({
  plugins: [react()],
  preview: { port: 5173, strictPort: true },
  server: {
    strictPort: true,
    proxy: { "/api": { target: "http://127.0.0.1:3000", changeOrigin: true } },
  },
});
