import type { NextConfig } from "next";

// Exportação estática para o GitHub Pages (gerada por scripts/build-pages.mjs)
const nextConfig: NextConfig = {
  output: "export",
  basePath: "__BASE__",
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: "__BASE__" },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
