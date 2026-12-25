import type { NextConfig } from "next";

// Hosted on GitHub Pages with a custom domain at the root, so no basePath.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
