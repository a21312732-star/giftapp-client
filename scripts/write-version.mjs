import fs from "node:fs";
let version = process.env.APP_VERSION;
if (!version) {
  try {
    const { execSync } = await import("node:child_process");
    version = execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    version = String(Date.now());
  }
}
fs.writeFileSync("dist/version.json", JSON.stringify({ version }));
console.log("Created dist/version.json", version);
