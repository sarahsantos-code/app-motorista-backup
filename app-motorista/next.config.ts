import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "10.55.49.20", "*.loca.lt", "*.trycloudflare.com", "themselves-interest-average-def.trycloudflare.com"],
  devIndicators: false,
  turbopack: {
    root: __dirname,
  },
  // Headers for PWA support
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
