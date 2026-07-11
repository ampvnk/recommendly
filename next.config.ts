import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'image.tmdb.org',
      },
      {
        protocol: 'https',
        hostname: 'covers.openlibrary.org',
      },
      {
        protocol: 'https',
        hostname: 'books.google.com',   // Google Books covers
      },
      {
        protocol: 'https',
        hostname: 'pfwpnjckyrjefwwpdyhi.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'www.google.com',  // favicon service for bookstores/music
      },
      {
        protocol: 'https',
        hostname: '**.mzstatic.com',  // iTunes / Apple Music artwork
      },
      {
        protocol: 'https',
        hostname: 'is*.mzstatic.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',  // Wikipedia game covers
      },
      {
        protocol: 'https',
        hostname: '**.cloudflare.steamstatic.com',  // Steam capsule art
      },
      {
        protocol: 'https',
        hostname: 'media.rawg.io',  // RAWG game covers
      },
      {
        protocol: 'https',
        hostname: '**.dzcdn.net',  // Deezer album covers
      },
      {
        protocol: 'https',
        hostname: 'coverartarchive.org',  // MusicBrainz Cover Art Archive
      },
      {
        protocol: 'https',
        hostname: '**.archive.org',  // CAA redirects to archive.org mirrors
      },
    ],
  },

  // Security headers on every response. A full script-src/connect-src CSP would
  // need per-request nonces (Next injects inline hydration scripts) and an
  // allowlist for Supabase + every image CDN — easy to break silently. Instead
  // we lock down the high-value directives that don't touch scripts/styles/
  // images/XHR, and fix the actual XSS sinks at the source (URL validation).
  async headers() {
    const csp = [
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join('; ')
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ]
  },
};

export default nextConfig;
