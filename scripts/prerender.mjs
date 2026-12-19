import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const outputPath = fileURLToPath(new URL("../dist/index.html", import.meta.url));
const manifestPath = fileURLToPath(new URL("../dist/.vite/manifest.json", import.meta.url));
const rootMarker = '<div id="root"></div>';
const vite = await createServer({
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

try {
  const { default: App } = await vite.ssrLoadModule("/src/App.jsx");
  const renderedApp = renderToString(
    React.createElement(React.StrictMode, null, React.createElement(App))
  );
  const html = await readFile(outputPath, "utf8");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

  if (!html.includes(rootMarker)) {
    throw new Error("Could not find the portfolio root in dist/index.html.");
  }

  const renderedAppWithBuiltAssets = Object.entries(manifest).reduce(
    (markup, [source, asset]) => {
      if (!/\.(avif|gif|jpe?g|png|svg|webp|ico)$/i.test(source)) return markup;
      return markup.replaceAll(`/${source}`, `/${asset.file}`);
    },
    renderedApp
  );

  await writeFile(
    outputPath,
    html.replace(rootMarker, `<div id="root">${renderedAppWithBuiltAssets}</div>`)
  );
} finally {
  await vite.close();
}
