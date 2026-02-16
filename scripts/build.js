const esbuild = require("esbuild");
const path = require("path");
const fs = require("fs");

const dist = path.join(__dirname, "..", "dist");
const distUi = path.join(dist, "ui");

if (!fs.existsSync(distUi)) fs.mkdirSync(distUi, { recursive: true });

async function build() {
  await Promise.all([
    esbuild.build({
      entryPoints: ["src/background.ts"],
      bundle: true,
      format: "iife",
      outfile: "dist/background.js",
      platform: "browser",
      target: "es2020",
      sourcemap: true,
    }),
    esbuild.build({
      entryPoints: ["src/contentScript.ts"],
      bundle: true,
      format: "iife",
      outfile: "dist/contentScript.js",
      platform: "browser",
      target: "es2020",
      sourcemap: true,
    }),
    esbuild.build({
      entryPoints: ["src/ui/panel.ts"],
      bundle: true,
      format: "iife",
      outfile: "dist/ui/panel.js",
      platform: "browser",
      target: "es2020",
      sourcemap: true,
    }),
    esbuild.build({
      entryPoints: ["src/demo.ts"],
      bundle: true,
      format: "cjs",
      outfile: "dist/demo.js",
      platform: "node",
      target: "es2020",
    }),
  ]);

  fs.copyFileSync("src/ui/panel.html", "dist/ui/panel.html");
  fs.copyFileSync("src/ui/panel.css", "dist/ui/panel.css");
  fs.copyFileSync("src/content.css", "dist/content.css");
  fs.copyFileSync("manifest.json", "dist/manifest.json");

  // Manifest in dist must reference correct paths (no dist/ prefix inside dist)
  const manifest = JSON.parse(fs.readFileSync("dist/manifest.json", "utf8"));
  manifest.background.service_worker = "background.js";
  manifest.content_scripts[0].js = ["contentScript.js"];
  manifest.content_scripts[0].css = ["content.css"];
  manifest.side_panel.default_path = "ui/panel.html"; // внутри dist/
  fs.writeFileSync("dist/manifest.json", JSON.stringify(manifest, null, 2));

  console.log("Build complete. Load dist/ as unpacked extension.");
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});
