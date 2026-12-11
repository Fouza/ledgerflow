import type { NextConfig } from "next";

// Pin Turbopack to this folder so a lockfile higher up the tree does not confuse the dev server.
const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
