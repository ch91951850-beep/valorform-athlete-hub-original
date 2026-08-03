import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

const asyncCssPlugin: Plugin = {
  name: "async-css",
  apply: "build",
  transformIndexHtml(html) {
    return html.replace(
      /<link rel="stylesheet"([^>]*?)href="([^"]+\.css)"([^>]*)>/g,
      (_m, pre, href, post) =>
        `<link rel="preload" as="style"${pre}href="${href}"${post} onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet"${pre}href="${href}"${post}></noscript>`
    );
  },
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mcpPlugin(),
    mode === "development" && componentTagger(),
    asyncCssPlugin,
  ].filter(Boolean),
  build: {
    sourcemap: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/react-router|react-dom|\/react\//.test(id)) return "react-vendor";
          if (id.includes("@radix-ui")) return "ui-vendor";
          if (id.includes("@supabase")) return "supabase-vendor";
          if (id.includes("i18next")) return "i18n-vendor";
          if (id.includes("recharts") || id.includes("d3-")) return "charts-vendor";
          return "vendor";
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
