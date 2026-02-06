import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "exposingfoodtoxins.com",
      },
    ],
  },
};

export default nextConfig;
