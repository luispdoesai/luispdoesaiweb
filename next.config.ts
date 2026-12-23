import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The agency site that used to be here had these pages.
  redirects: async () => [
    { source: "/contact", destination: "/book", permanent: true },
    { source: "/services", destination: "/#what", permanent: true },
    { source: "/results", destination: "/work", permanent: true },
    { source: "/process", destination: "/about", permanent: true },
  ],
};

export default nextConfig;
