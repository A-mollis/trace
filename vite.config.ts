import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      // Use the manifest.json in public folder
      manifest: false,
      // Include all static assets
      includeAssets: [
        "favicon.ico",
        "icon-192.png",
        "icon-512.png",
        "robots.txt",
      ],
      workbox: {
        // Cache all static assets
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        // Clean old caches on update
        cleanupOutdatedCaches: true,
        // Take control immediately on install
        skipWaiting: true,
        // Claim all clients immediately
        clientsClaim: true,
        // Runtime caching for API calls - don't cache, just handle gracefully
        runtimeCaching: [
          {
            // Don't cache Supabase API calls
            urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
            handler: "NetworkOnly",
            options: {
              backgroundSync: {
                name: "supabase-queue",
                options: {
                  maxRetentionTime: 24 * 60, // 24 hours
                },
              },
            },
          },
        ],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    sourcemap: mode === "development",
  },
}));
