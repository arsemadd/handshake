import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Auth pages need cookies/session — keep dynamic for the beta */
  cacheComponents: false,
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
