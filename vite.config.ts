import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const webPort = Number.parseInt(process.env.VITE_WEB_PORT ?? "5173", 10);
const serverPort = Number.parseInt(process.env.VITE_SERVER_PORT ?? "8787", 10);

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: webPort,
    strictPort: true,
    proxy: {
      "/api": `http://127.0.0.1:${serverPort}`,
    },
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
});
