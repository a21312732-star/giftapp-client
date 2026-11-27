import React from "react";
import { createRoot } from "react-dom/client";
import WebApp, { isDemoMode } from "./lib/telegram";
import { installMockFetch } from "./lib/demo";
import "./global.css";

const container = document.getElementById("root");
if (!container) throw new Error("Failed to find the root element");
const root = createRoot(container);

if (isDemoMode) {
  installMockFetch();
}

const DemoBadge: React.FC = () =>
  isDemoMode ? (
    <div
      style={{
        position: "fixed",
        top: "10px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        padding: "4px 12px",
        borderRadius: "999px",
        background: "rgba(82, 136, 193, 0.22)",
        border: "1px solid rgba(120, 170, 220, 0.35)",
        color: "#cfe0f0",
        fontSize: "11px",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        pointerEvents: "none",
        backdropFilter: "blur(6px)",
      }}
    >
      Demo · mock data
    </div>
  ) : null;

import("./App").then(({ default: App }) => {
  root.render(
    <React.StrictMode>
      <DemoBadge />
      <App />
    </React.StrictMode>
  );
});

// Make sure the Telegram client hides its own loader once the bundle is up.
try {
  WebApp.ready();
} catch {
  /* noop */
}
