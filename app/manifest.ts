import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Elephantpath Coffee Shop',
    short_name: 'Elephantpath',
    description: 'Crafted coffee rituals, ordering, and real-time menu management.',
    scope: '/',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF7F2',
    theme_color: '#2C221E',
    icons: [
      {
        src: '/icons/icon-192.jpg',
        sizes: '192x192',
        type: 'image/jpeg',
      },
      {
        src: '/icons/icon-512.jpg',
        sizes: '512x512',
        type: 'image/jpeg',
      },
    ],
  };
}