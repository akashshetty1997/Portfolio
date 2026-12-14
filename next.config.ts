import type { NextConfig } from 'next';

const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
// The admin must never load inside another site's frame (clickjacking).
const admin = [...noindex, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }];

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
      { source: '/keystatic', headers: admin },
      { source: '/keystatic/:path*', headers: admin },
      { source: '/api/:path*', headers: noindex },
    ];
  },
  async redirects() {
    return [
      { source: '/documents/akash_shetty_resume.pdf', destination: '/resume', permanent: true },
      // Old slug of the FitLens post, still in Google's index.
      { source: '/blog/why-my-react-native-app-didnt-feel-native', destination: '/blog/fitlens-ui-engineering', permanent: true },
    ];
  },
};

export default nextConfig;
