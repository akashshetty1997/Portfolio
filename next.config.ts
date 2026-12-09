import type { NextConfig } from 'next';

const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  // A stray lockfile in the home folder otherwise becomes the inferred workspace root.
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      { source: '/keystatic', headers: noindex },
      { source: '/keystatic/:path*', headers: noindex },
      { source: '/api/:path*', headers: noindex },
    ];
  },
  async redirects() {
    return [{ source: '/documents/akash_shetty_resume.pdf', destination: '/resume', permanent: true }];
  },
};

export default nextConfig;
