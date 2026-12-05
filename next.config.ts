import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a self-contained static site into ./out for direct upload to
  // Netlify Drop (or any static host).
  output: "export",

  poweredByHeader: false,

  images: { unoptimized: true },
};

export default nextConfig;
