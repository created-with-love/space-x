import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    qualities: [75],
    remotePatterns: [
      // Launch Library 2 media (prod + dev mirror)
      {
        protocol: 'https',
        hostname: 'thespacedevs-prod.nyc3.digitaloceanspaces.com',
        pathname: '/media/**',
      },
      {
        protocol: 'https',
        hostname: 'thespacedevs-dev.nyc3.digitaloceanspaces.com',
        pathname: '/media/**',
      },
      // YouTube thumbnails for the webcast facade
      { protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' },
    ],
  },
  async headers() {
    // Static media in /public isn't content-hashed, so Vercel defaults to
    // `max-age=0, must-revalidate`. File names are versioned instead
    // (e.g. space-720.mp4) — rename a file when its content changes.
    const longCache = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    return [
      { source: '/video/:file*', headers: longCache },
      { source: '/rockets/:file*', headers: longCache },
    ];
  },
  async redirects() {
    return [
      { source: '/launches/page/1', destination: '/launches', permanent: true },
      // Old CRA routes
      { source: '/calendar', destination: '/launches', permanent: true },
      { source: '/details/:id', destination: '/launches', permanent: true },
      { source: '/rocket/Falcon_1', destination: '/rockets/falcon-1', permanent: true },
      { source: '/rocket/Falcon_9', destination: '/rockets/falcon-9', permanent: true },
      { source: '/rocket/Falcon_Heavy', destination: '/rockets/falcon-heavy', permanent: true },
      { source: '/rocket/Starship', destination: '/rockets/starship', permanent: true },
    ];
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
