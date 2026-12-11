import type { NextConfig } from "next";

// Cache Components disabled on purpose: every FirstTest page shows live,
// per-request test data, so the simpler fully-dynamic model is safer here.
const nextConfig: NextConfig = {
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
