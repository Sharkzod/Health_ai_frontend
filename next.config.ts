import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable turbopack temporarily to avoid font issues
  experimental: {
    turbo: false
  }
};

export default nextConfig;