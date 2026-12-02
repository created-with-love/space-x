import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SpaceX Explorer',
    short_name: 'SpaceX',
    description: 'SpaceX rockets and launch history',
    start_url: '/',
    display: 'standalone',
    background_color: '#03060b',
    theme_color: '#03060b',
    icons: [
      { src: '/icons/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
