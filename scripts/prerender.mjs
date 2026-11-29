// Puts the server-rendered page into dist/index.html. Run after both Vite builds.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const page = new URL("dist/index.html", root);
const { render } = await import(new URL("dist-ssr/entry-server.js", root));

const marker = '<div id="root"></div>';
const html = readFileSync(page, "utf8");
if (!html.includes(marker)) throw new Error(`prerender: ${marker} not found in dist/index.html`);

const app = render();
if (!app.includes("<h1")) throw new Error("prerender: rendered page has no heading");

// Every local asset the HTML points at must exist in the client build.
for (const [, path] of app.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
  if (!existsSync(new URL(`dist${path}`, root))) throw new Error(`prerender: missing asset ${path}`);
}

writeFileSync(page, html.replace(marker, () => `<div id="root">${app}</div>`));
rmSync(new URL("dist-ssr/", root), { recursive: true, force: true });
console.log(`prerender: ${app.length} chars of HTML`);
