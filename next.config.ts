
import type { NextConfig } from "next";

const API_ORIGIN = process.env.API_ORIGIN;

const nextConfig: NextConfig = {
  experimental: {
    proxyTimeout: 60_000,
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `/${API_ORIGIN}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
