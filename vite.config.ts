import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom"],
  },
  // Pages are lazy-loaded, so without scanning every source file the dev
  // server discovers some deps mid-session, re-bundles them under a new hash,
  // and the page ends up with two Reacts ("Cannot read properties of null
  // (reading 'useRef')").
  optimizeDeps: {
    entries: ["index.html", "src/**/*.{ts,tsx}"],
  },
  build: {
    rollupOptions: {
      output: {
        // Split rarely-changing vendor code into its own chunk so a deploy of
        // app code does not force users to re-download React. framer-motion is
        // deliberately left unpinned so Rollup can split its feature bundle out
        // into the async chunk that <LazyMotion> loads.
        manualChunks(id) {
          if (!id.includes("node_modules")) return
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/")
          )
            return "vendor-react"
        },
      },
    },
  },
})
