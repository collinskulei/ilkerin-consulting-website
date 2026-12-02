import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Public files in Supabase Storage (team photos, blog images).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  partialPrefetching: true,
  poweredByHeader: false,
  // Baseline security headers for every response.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          // No includeSubDomains: email, webmail and cPanel subdomains stay on the old host, and a
          // two-year HSTS rule would break any of them that ever lacks a valid certificate.
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
        ],
      },
    ];
  },
  // Old WordPress URLs -> new pages (permanent, so search engines move rankings over).
  async redirects() {
    const toHome = ["/home", "/sample-page", "/corporate-3-news", "/corporate-3-landing", "/shop", "/cart", "/checkout", "/my-account"];
    return [
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/our-capabilities", destination: "/services", permanent: true },
      { source: "/contacts", destination: "/contact", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/blog", destination: "/insights", permanent: true },
      { source: "/category/:slug", destination: "/insights/category/:slug", permanent: true },
      // Slug typo fixed in the new site
      {
        source: "/2024/06/23/pricing-for-digital-financila-products",
        destination: "/insights/pricing-for-digital-financial-products",
        permanent: true,
      },
      // WordPress date-based post URLs: /2024/08/02/slug
      {
        source: "/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug",
        destination: "/insights/:slug",
        permanent: true,
      },
      { source: "/portfolio/:slug*", destination: "/services/corporate-finance", permanent: true },
      // Remaining URLs from the WordPress sitemap and feeds
      { source: "/wpt-testimonial/:id*", destination: "/", permanent: true },
      { source: "/author/:slug*", destination: "/about", permanent: true },
      { source: "/feed", destination: "/feed.xml", permanent: true },
      { source: "/comments/feed", destination: "/feed.xml", permanent: true },
      { source: "/category/:slug/feed", destination: "/feed.xml", permanent: true },
      ...toHome.map((source) => ({ source, destination: "/", permanent: true })),
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
