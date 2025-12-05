/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: false, // ⬅ MATIKAN TOTAL, sumber masalahnya

  // Hapus atau matikan Turbopack
  turbopack: false, // atau hapus key ini sama sekali

  env: {
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  },

  experimental: {
    serverActions: true,
  },
};

export default nextConfig;
