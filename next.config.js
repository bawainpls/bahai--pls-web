/** @type {import('next').NextConfig} */
const secure = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Frame-Options', value: 'DENY' },
];
module.exports = {
  poweredByHeader: false,
  async rewrites() {
    return [
      { source: '/app', destination: '/app.html' },
      { source: '/lacak/:token', destination: '/app.html' },
      { source: '/testimoni', destination: '/app.html' },
      { source: '/katalog', destination: '/app.html' },
      { source: '/login', destination: '/login.html' },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: secure },
      { source: '/lacak/:token', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
      { source: '/api/katalog-foto/:id', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }] },
    ];
  },
};
