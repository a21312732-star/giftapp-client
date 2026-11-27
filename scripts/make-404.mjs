// GitHub Pages has no SPA fallback: unknown paths are answered with 404.html.
// Copying the built index.html there lets the client-side router handle deep links.
import { copyFileSync } from "node:fs";

copyFileSync("dist/index.html", "dist/404.html");
console.log("Created dist/404.html");
