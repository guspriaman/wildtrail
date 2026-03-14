/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: false,

  turbopack: false,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "backend.destinasian.co.id",
        pathname: "/**",
      },
    ],
  },

  env: {
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  },

  experimental: {
    serverActions: true,
  },

  // ✅ FIX SCSS HMR removeChild BUG
  webpack(config) {
    config.watchOptions = {
      poll: 1000,
      aggregateTimeout: 300,
    };

    return config;
  },
};

export default nextConfig;
