import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AI Gurukul 2.0',
    short_name: 'AI Gurukul',
    description:
      'Ancient Wisdom for Modern Life – Sacred Library, Ayurveda, Vedic Knowledge Graph, Quizzes, Games, and Languages.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FAF6EC',
    theme_color: '#FAF6EC',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
