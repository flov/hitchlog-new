import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      // Ride photos (CarrierWave on S3)
      { protocol: "https", hostname: "s3-eu-west-1.amazonaws.com" },
      { protocol: "https", hostname: "*.amazonaws.com" },
      // Avatars
      { protocol: "https", hostname: "www.gravatar.com" },
      // YouTube thumbnails
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
