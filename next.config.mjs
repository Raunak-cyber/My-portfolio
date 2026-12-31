/** Static export: `npm run build` writes a plain website to /out that any host can serve. */
export default {
  output: "export",
  images: { unoptimized: true },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
};
