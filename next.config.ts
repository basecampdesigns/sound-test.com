import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App Router is enabled by default in Next.js 14
  
  // Headers for SharedArrayBuffer support (required for AudioWorklet)
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
        ],
      },
    ];
  },
  
  // Performance optimizations
  images: {
    formats: ["image/webp", "image/avif"],
  },
  
  // Enable compression
  compress: true,
  
  // PWA will be configured in Phase 14
};

export default nextConfig;
