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
  // Umami analytics, served first-party so ad blockers don't drop it. UMAMI_URL must reach Umami directly (not
  // through Caddy), so the visitor's X-Forwarded-For arrives intact. Read at build time.
  async rewrites() {
    const umami = process.env.UMAMI_URL;
    if (!umami) return [];
    return [
      { source: "/hl/app.js", destination: `${umami}/script.js` },
      { source: "/hl/api/send", destination: `${umami}/api/send` },
    ];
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
