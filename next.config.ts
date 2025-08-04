import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,

  images: {
    unoptimized: true, 
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://rm-hotline.ru/api/:path*",
      },
    ];
  },
};

export default nextConfig;
