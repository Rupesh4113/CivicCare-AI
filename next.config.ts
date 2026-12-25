import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingExcludes: {
    "*": [
      "services/**/*",
      "presentation/**/*",
      "docs/**/*",
      "tests/**/*",
      "database/**/*",
      // Keep @swc/helpers in the trace: the Next.js server requires it at startup.
      "node_modules/@swc/core*/**/*",
      "node_modules/esbuild/**/*",
      "node_modules/typescript/**/*",
      "node_modules/vitest/**/*",
      "node_modules/vite/**/*",
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
