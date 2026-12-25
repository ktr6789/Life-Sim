import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
// Vite collects licences for bundled modules. Dexie also ships a NOTICE.
const notices = readFileSync("dist/licenses.txt", "utf8");
if (!notices.includes("Lucide Icons") || !notices.includes("Cole Bemis")) {
  throw new Error("Lucide or Feather attribution missing from the build");
}
writeFileSync(
  "dist/licenses.txt",
  notices + "\n\n" + readFileSync("node_modules/dexie/NOTICE", "utf8"),
);
const urls = [
  "/licenses.txt",
  "/index.html",
  "/book.svg",
  "/manifest.webmanifest",
  ...readdirSync("dist/assets").map((file) => "/assets/" + file),
];
const hash = createHash("sha256");
for (const url of urls) hash.update(readFileSync("dist" + url));
const worker = readFileSync("scripts/worker.js", "utf8");
writeFileSync(
  "dist/sw.js",
  'const cacheName="years-between-' +
    hash.update(worker).digest("hex").slice(0, 16) +
    '", urls=' +
    JSON.stringify(urls) +
    ";\n" +
    worker,
);

// A second entry point for opening the built game directly from disk.
// Keep the normal PWA and its cache independent of this duplicate bundle.
const html = readFileSync("dist/index.html", "utf8");
const script = /<script\b[^>]*src="\.?(\/assets\/[^"]+\.js)"[^>]*><\/script>/;
const style = /<link\b[^>]*href="\.?(\/assets\/[^"]+\.css)"[^>]*>/;
if (!script.test(html) || !style.test(html)) {
  throw new Error("Missing entry script or stylesheet for standalone play");
}
function inlineFile(path) {
  return readFileSync("dist" + path, "utf8");
}
function dataUrl(path, type) {
  return (
    "data:" + type + ";base64," + readFileSync("dist" + path).toString("base64")
  );
}
const standalone = html
  .replace(/<link rel="manifest"[^>]*>/, "")
  .replace(/\.?\/book\.svg/, dataUrl("/book.svg", "image/svg+xml"))
  .replace(/\.?\/licenses\.txt/, dataUrl("/licenses.txt", "text/plain"))
  .replace(style, (_, path) => "<style>" + inlineFile(path) + "</style>")
  .replace(
    script,
    (_, path) =>
      '<script type="module">' +
      inlineFile(path).replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
writeFileSync("dist/Years-Between.html", standalone);
