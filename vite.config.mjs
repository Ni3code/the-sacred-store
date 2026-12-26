import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    fs: { deny: ["**/.env", "**/.env.*", "**/*.{crt,pem,key}", "**/.git/**", "**/medusa/.local/**", "**/medusa/.medusa/**", "**/medusa/static/**"] },
    host: "0.0.0.0",
    proxy: {
      "/store/": {
        target: "https://admin.thesacred.store",
        changeOrigin: true,
        configure(proxy) {
          proxy.on("proxyReq", req => {
            req.removeHeader("cookie");
            req.removeHeader("authorization");
          });
        },
      },
    },
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react()],
});
