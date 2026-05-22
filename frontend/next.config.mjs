/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    allowedDevOrigins: ["webeng.digital-lab.dev"],
  },
};

export default nextConfig;
