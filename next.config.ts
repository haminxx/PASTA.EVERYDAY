import type { NextConfig } from "next";

const workerApi = process.env.API_URL ?? "http://127.0.0.1:8787";

const nextConfig: NextConfig = {
  generateBuildId: async () => process.env.BUILD_ID ?? "dev",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "source.unsplash.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  async rewrites() {
    if (process.env.NEXT_PUBLIC_API_PROXY !== "true") return [];
    return [
      {
        source: "/corbel-api/:path*",
        destination: `${workerApi.replace(/\/$/, "")}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;