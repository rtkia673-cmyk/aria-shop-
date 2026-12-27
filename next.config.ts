import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // برای آپلود تصویر محصولات از طریق Server Action / API Route
      bodySizeLimit: "3mb",
    },
  },
};

export default nextConfig;
