import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old flat dashboard URLs -> /dashboard, which redirects to the
  // signed-in user's role home (e.g. /dashboard/patient).
  async redirects() {
    return ["book", "appointments", "queue", "lab", "billing", "patients", "notifications", "admin"]
      .map((slug) => ({ source: `/dashboard/${slug}`, destination: "/dashboard", permanent: false }));
  },
  cacheComponents: true,
  partialPrefetching: true,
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
