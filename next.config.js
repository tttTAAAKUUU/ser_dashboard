/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/login", destination: "/auth/login", permanent: false },
      { source: "/signin", destination: "/auth/login", permanent: false },
      { source: "/sign-in", destination: "/auth/login", permanent: false },
      { source: "/signup", destination: "/auth/register", permanent: false },
      { source: "/register", destination: "/auth/register", permanent: false },
      { source: "/sign-up", destination: "/auth/register", permanent: false },
      { source: "/auth/signup", destination: "/auth/register", permanent: false },
      { source: "/reset-password", destination: "/auth/reset-password", permanent: false },
      { source: "/forgot-password", destination: "/auth/forgot-password", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: 'utfs.io',
      },
      {
        protocol: 'https',
        hostname: 'bosimages.blob.core.windows.net',
      },
      {
        protocol: 'https',
        hostname: 'example.com',
      },
    ],
  },
};

module.exports = nextConfig;