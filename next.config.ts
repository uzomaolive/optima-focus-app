import type { NextConfig } from "next";

// GitHub Pages project sites are served from /<repo-name>. The deploy workflow
// sets this at build time so client bundles and assets resolve under that path.
// Leave it empty for local development and root-domain deployments.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
