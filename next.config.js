/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // AVIF is about a third smaller but slow to make. Vercel does that for us;
    // anywhere else, visitors would be waiting on our own server.
    formats: process.env.VERCEL ? ["image/avif", "image/webp"] : ["image/webp"],
    // Every picture's address changes when the picture does.
    minimumCacheTTL: 60 * 60 * 24 * 365,
    // Album covers, for the record player on About.
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
};

module.exports = nextConfig;
