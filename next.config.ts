import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "frame-src https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  /* Aggressive caching for static assets — Vercel immutable hashed filenames */
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const staticAssetHeaders = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,

  /* ── Server packages that must NOT be bundled into the edge/client ── */
  serverExternalPackages: [
    "@prisma/client",
    "bcryptjs",
    "nodemailer",
    "sharp",
  ],

  /* ── Compiler optimisations ── */
  compiler: {
    // Remove console.log in production (keeps warns/errors)
    removeConsole: isDev ? false : { exclude: ["error", "warn"] },
  },

  /* ── Image optimisation ── */
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },

  /* ── Turbopack (dev) ── */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  /* ── Webpack bundle optimisation (production builds) ── */
  webpack(config, { isServer }) {
    if (!isServer) {
      /* Split three.js into its own chunk so it only loads when needed */
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...((config.optimization as { splitChunks?: object }).splitChunks ?? {}),
          cacheGroups: {
            ...((config.optimization as { splitChunks?: { cacheGroups?: object } }).splitChunks?.cacheGroups ?? {}),
            three: {
              test: /[\\/]node_modules[\\/]three[\\/]/,
              name: "vendor-three",
              chunks: "async" as const,
              priority: 30,
              enforce: true,
            },
            gsap: {
              test: /[\\/]node_modules[\\/]gsap[\\/]/,
              name: "vendor-gsap",
              chunks: "async" as const,
              priority: 25,
              enforce: true,
            },
            recharts: {
              test: /[\\/]node_modules[\\/](recharts|d3-|victory-)[\\/]/,
              name: "vendor-recharts",
              chunks: "async" as const,
              priority: 20,
              enforce: true,
            },
            lenis: {
              test: /[\\/]node_modules[\\/]lenis[\\/]/,
              name: "vendor-lenis",
              chunks: "async" as const,
              priority: 15,
              enforce: true,
            },
          },
        },
      };
    }
    return config;
  },

  async headers() {
    return [
      /* Security headers on all routes */
      {
        source: "/:path*",
        headers: securityHeaders.filter((h) => h.key !== "Cache-Control"),
      },
      /* Long-lived cache for hashed static assets */
      {
        source: "/_next/static/:path*",
        headers: staticAssetHeaders,
      },
      {
        source: "/brand/:path*",
        headers: staticAssetHeaders,
      },
      {
        source: "/manifest.webmanifest",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
};

export default nextConfig;
