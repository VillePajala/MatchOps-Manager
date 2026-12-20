import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // End-to-end tests build with frozen fixture data into their own folder, so they never mix with the real build.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
};

export default nextConfig;
