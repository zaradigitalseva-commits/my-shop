import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./style.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Temporarily disable the MY SHOP service worker and remove its old shell cache.
// This forces the next page load to fetch the current app files directly.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key.startsWith("my-shop-shell-"))
            .map((key) => caches.delete(key))
        );
      }
    } catch (error) {
      console.error("MY SHOP cache cleanup failed:", error);
    }
  });
}
