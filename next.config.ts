import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Workout page replaced /running; keep old links and Pi Tiles embeds working.
  async redirects() {
    return [{ source: "/running", destination: "/workout", permanent: false }];
  },
};

export default nextConfig;
