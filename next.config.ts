import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  compress: false,
  skipTrailingSlashRedirect: true,
  async rewrites() {
    const api = process.env.API_URL ?? "http://127.0.0.1:8000";
    const sse = process.env.SSE_URL ?? "http://127.0.0.1:8001";
    return [
      { source: "/backend/:path*/", destination: `${api}/:path*/` },
      { source: "/backend/:path*", destination: `${api}/:path*` },
      { source: "/sse/:channel", destination: `${sse}/:channel` },
    ];
  },
};



export default nextConfig;
