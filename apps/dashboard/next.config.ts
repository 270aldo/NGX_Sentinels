import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    dirs: ["app", "components", "lib", "stores", "hooks"],
  },
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
