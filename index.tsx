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

import("./App").then(({ default: App }) => {
  root.render(
    <React.StrictMode>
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
