/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow larger body for file uploads
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

module.exports = nextConfig;
