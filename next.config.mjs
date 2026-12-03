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
  // The account-deletion page (Google Play) lives on the TailorX API (Azure). Vercel fetches it, and the calls the
  // page makes, from there, so people see it on tailorx.nexvorasolutions.tech/delete-account with this site's SSL.
  async rewrites() {
    const tailorx = [{ type: "host", value: "tailorx.nexvorasolutions.tech" }];
    const app = [{ type: "host", value: "app.tailorx.nexvorasolutions.tech" }];
    const api = "https://tailor-management-api-2026-fxdbbtgaarc9gfb9.southeastasia-01.azurewebsites.net/api";
    return {
      beforeFiles: [
        { source: "/", has: tailorx, destination: "/tailorx" },
        { source: "/privacy-policy", has: tailorx, destination: "/tailorx/privacy-policy" },
        { source: "/privacy", has: tailorx, destination: "/tailorx/privacy-policy" },
        { source: "/support", has: tailorx, destination: "/tailorx/support" },
        { source: "/download/TailorX.apk", has: tailorx, destination: "/tailorx/TailorX.apk" },
        { source: "/delete-account", has: tailorx, destination: `${api}/legal/delete-account` },
        { source: "/api/auth/otp/:step(send|verify)", has: tailorx, destination: `${api}/auth/otp/:step` },
        { source: "/api/account/delete", has: tailorx, destination: `${api}/account/delete` },
        // app.tailorx.nexvorasolutions.tech: the TailorX web app (the Expo app's web build, copied into public/tailorx-app
        // by tailor-management/scripts/publish-web.sh). Its files keep their paths; every other path opens the app (SPA).
        { source: "/_expo/:path*", has: app, destination: "/tailorx-app/_expo/:path*" },
        { source: "/assets/:path*", has: app, destination: "/tailorx-app/assets/:path*" },
        { source: "/:file(manifest.json|logo192.png|logo512.png|favicon.ico|metadata.json)", has: app, destination: "/tailorx-app/:file" },
        // (rewrites run one after another: the app's own files, already pointed at /tailorx-app above, are left alone)
        { source: "/:path((?!tailorx-app/|_expo/|assets/).*)", has: app, destination: "/tailorx-app/index.html" },
      ],
    };
  },
  // nexvorasolutions.tech/tailorx… sends people to the TailorX address, so every link and Google see one URL.
  // Only on the main domain: on tailorx.nexvorasolutions.tech the /tailorx pages are reached through the rewrites above.
  async redirects() {
    const main = [{ type: "host", value: "(www\\.)?nexvorasolutions\\.tech" }];
    const to = "https://tailorx.nexvorasolutions.tech";
    return [
      { source: "/tailorx", has: main, destination: `${to}/`, permanent: true },
      { source: "/tailorx/privacy-policy", has: main, destination: `${to}/privacy-policy`, permanent: true },
      { source: "/tailorx/support", has: main, destination: `${to}/support`, permanent: true },
    ];
  },
  async headers() {
    const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/images/:path*", headers: longCache },
      // TailorX web app: hashed bundles cached for good, the page itself always fresh (a new build shows at once)
      { source: "/tailorx-app/_expo/:path*", headers: longCache },
      { source: "/tailorx-app/index.html", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/_expo/:path*", has: [{ type: "host", value: "app.tailorx.nexvorasolutions.tech" }], headers: longCache },
      { source: "/:path((?!_expo/|assets/).*)", has: [{ type: "host", value: "app.tailorx.nexvorasolutions.tech" }], headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "X-Robots-Tag", value: "noindex" }] },
      // the Android app: downloads as a file (not shown as text), and a new upload is picked up within an hour
      { source: "/:dir(download|tailorx)/TailorX.apk", headers: [{ key: "Content-Type", value: "application/vnd.android.package-archive" }, { key: "Content-Disposition", value: 'attachment; filename="TailorX.apk"' }, { key: "Cache-Control", value: "public, max-age=3600" }] },
      { source: "/favicon.png", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
    ];
  },
};
export default nextConfig;
