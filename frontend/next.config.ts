import type { NextConfig } from "next";

// The browser talks only to Next.js on :3000; Next.js forwards /api/* to the
// backend inside the Compose network, so there is one origin and no CORS (AD-1).
const BACKEND_URL = "http://backend:8000";

// Only compose.dev.yml sets this, so `next dev` accepts a phone on the LAN.
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  // The rewrite proxy cuts a request body at 10 MB by default. A PDF just over the limit must
  // still reach the backend, which answers `file_too_large` itself (Story 2.4).
  experimental: { proxyClientMaxBodySize: "15mb" },
  poweredByHeader: false,
  ...(allowedDevOrigins.length > 0 ? { allowedDevOrigins } : {}),
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
};

export default nextConfig;
