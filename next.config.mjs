/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: false, // ⬅ MATIKAN TOTAL, sumber masalahnya

  // Hapus atau matikan Turbopack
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
};

export default nextConfig;
