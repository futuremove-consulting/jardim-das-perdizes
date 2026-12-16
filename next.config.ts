import type { NextConfig } from "next";

// Build permission is deliberately server-side, never bundled into browser code.
if (process.env.VALIDATION_ONLY !== "1") {
  throw new Error("Set VALIDATION_ONLY=1 for this static validation release.");
}

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
