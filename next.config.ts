import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "openweathermap.org",
      },
    ],
  },
  // Suppress build warnings for Server Components using client-side APIs  
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000"],
    },
  },
  // Production performance optimizations
  compress: true,
  poweredByHeader: false,
};

export default nextConfig;
