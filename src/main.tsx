import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Force unregister Service Worker in development to prevent caching issues
if (import.meta.env.DEV && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      console.log("Unregistering dev service worker:", registration);
      registration.unregister();
    }
  });
}

// Only register service worker in production (sw.js doesn't exist in dev mode)
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });

      // Check for updates on page load
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener("statechange", () => {
            // When new SW is installed and waiting, reload to activate
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              // New content available, reload silently
              window.location.reload();
            }
          });
        }
      });

      // Also check for updates periodically (every 60 seconds)
      setInterval(() => {
        registration.update();
      }, 60 * 1000);

    } catch (error) {
      console.error("SW registration failed:", error);
    }
  });
}

createRoot(document.getElementById("root")!).render(<App />);
