import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old flat dashboard URLs -> /dashboard, which redirects to the
  // signed-in user's role home (e.g. /dashboard/patient).
  // NOTE: "admin" must NOT be in this list: /dashboard/admin is the
  // admin role home, redirecting it loops login -> /dashboard -> admin.
  async redirects() {
    return ["book", "appointments", "queue", "lab", "billing", "patients", "notifications"]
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
