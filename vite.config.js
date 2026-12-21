import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    assetsDir: "static"
  },
  server: {
    port: 5173,
    proxy: {
      "/auth": "http://127.0.0.1:7070",
      "/video": "http://127.0.0.1:7070",
    },
  },
  preview: {
    proxy: {
      "/auth": "http://127.0.0.1:7070",
      "/video": "http://127.0.0.1:7070",
    },
  },
});
