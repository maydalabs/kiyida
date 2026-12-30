/** @type {import('next').NextConfig} */
const config = {
  basePath: "/kiyida",
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  devIndicators: false,
  experimental: { cpus: 1 },
  webpack(c) {
    c.cache = false;
    return c;
  },
};
export default config;
