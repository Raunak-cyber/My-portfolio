// Bundles the whole site into one HTML file (preview/raunak-portfolio.html) that opens without a server.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs";

const mime = { webp: "image/webp", woff2: "font/woff2", svg: "image/svg+xml" };
const uri = (file) => `data:${mime[file.split(".").pop()]};base64,${readFileSync(`public${file}`).toString("base64")}`;

mkdirSync("preview", { recursive: true });
const assets = { "/cursor.webp": uri("/cursor.webp") };
// One wide size is enough offline
for (const f of readdirSync("public/work")) {
  const m = f.match(/^(.*)-(720|1200|2000|square)\.webp$/);
  if (m) assets[`/work/${f}`] = m[2] === "square" ? uri(`/work/${f}`) : `@${m[1]}`;
}
const wide = Object.fromEntries([...new Set(Object.values(assets).filter((v) => v[0] === "@"))].map((k) => [k, uri(`/work/${k.slice(1)}-1200.webp`)]));

execFileSync("npx", ["tailwindcss", "-i", "app/globals.css", "-o", "preview/tmp.css", "--minify"], { stdio: "ignore" });
const css = readFileSync("preview/tmp.css", "utf8").replace(/url\(["']?(\/fonts\/[^"')]+)["']?\)/g, (_, f) => `url(${uri(f)})`);
const js = (await build({
  stdin: {
    contents: `import { createRoot } from "react-dom/client"; import { createElement } from "react"; import { Portfolio } from "@/components/Portfolio"; createRoot(document.getElementById("root")).render(createElement(Portfolio));`,
    resolveDir: process.cwd(), loader: "tsx",
  },
  bundle: true, minify: true, write: false, format: "iife", target: "es2022", jsx: "automatic", tsconfig: "tsconfig.json",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_BASE_PATH": '""', "process.env.NEXT_PUBLIC_SITE_URL": '""' },
})).outputFiles[0].text.replaceAll("</script", "<\\/script");

writeFileSync("preview/raunak-portfolio.html", `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RAUNAK® | Creative Designer, Web Developer, Digital Creative</title><link rel="icon" href="${uri("/icon.svg")}"><style>${css}</style></head><body><div id="root"></div><script>(()=>{const a=${JSON.stringify(assets)},w=${JSON.stringify(wide)};for(const k in a)if(w[a[k]])a[k]=w[a[k]];globalThis.__ASSETS__=a})()</script><script>${js}</script></body></html>`);
rmSync("preview/tmp.css");
