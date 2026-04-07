import type { NextConfig } from "next";

const PYTHON_BACKEND = process.env.PYTHON_BACKEND_URL ?? "http://localhost:8780";

const nextConfig: NextConfig = {
  // Disable StrictMode double-invoke — it breaks WebRTC connections by calling
  // join() twice before the first leave() can deregister the UID from Agora.
  reactStrictMode: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${PYTHON_BACKEND}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
