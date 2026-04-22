/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy all /api/* requests to the backend so the browser never needs a
  // direct connection and CORS is not an issue in any environment.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL ?? "http://localhost:8000"}/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
