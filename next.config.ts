// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
// };

// export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    JWT_SECRET: 'secret-key',
  },
};

module.exports = nextConfig;
