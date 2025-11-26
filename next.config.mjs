/** @type {import('next').NextConfig} */

const nextConfig = {
  reactCompiler: false,   // ⬅ MATIKAN TOTAL, ini sumber masalahnya

  turbopack: {
    root: ".",
  },

  env: {
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  },

  experimental: {
    serverActions: true,
  },
};

export default nextConfig;
