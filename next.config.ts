import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse", "mammoth", "firebase-admin"],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;