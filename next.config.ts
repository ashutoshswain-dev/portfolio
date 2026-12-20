import type { NextConfig } from "next";

const IMMUTABLE_CACHE = [
  {
    key: "Cache-Control",
    value: "public, max-age=31536000, immutable",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/models/:path*",
        headers: IMMUTABLE_CACHE,
      },
      {
        source: "/assets/:path*",
        headers: IMMUTABLE_CACHE,
      },
      {
        source: "/textures/:path*",
        headers: IMMUTABLE_CACHE,
      },
    ];
  },
};

export default nextConfig;
