/** @type {import('next').NextConfig} */
const nextConfig = {
  // allow verification builds into a separate folder so they never clobber a running `next dev`
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // optimised images stay cached for 30 days (Dashboard > Settings > Cache & speed clears them)
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: { optimizePackageImports: ["lucide-react", "gsap"] },
  // tailorx.nexvorasolutions.tech shows the TailorX pages at its root (the /tailorx paths keep working too).
  // The domain is added in Vercel > Project > Settings > Domains; the * wildcard DNS record already points to Vercel.
  async rewrites() {
    const tailorx = [{ type: "host", value: "tailorx.nexvorasolutions.tech" }];
    return {
      beforeFiles: [
        { source: "/", has: tailorx, destination: "/tailorx" },
        { source: "/privacy-policy", has: tailorx, destination: "/tailorx/privacy-policy" },
      ],
    };
  },
  async headers() {
    const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/images/:path*", headers: longCache },
      { source: "/favicon.png", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
    ];
  },
};
export default nextConfig;
