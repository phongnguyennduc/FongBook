import { copyFile } from "node:fs/promises";

// GitHub Pages serves 404.html for paths that do not exist as files.
// The same SPA then lets BrowserRouter resolve the requested URL.
await copyFile(new URL("../dist/index.html", import.meta.url), new URL("../dist/404.html", import.meta.url));
console.log("SPA fallback: dist/404.html");
