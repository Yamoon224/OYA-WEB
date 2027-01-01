import type { MetadataRoute } from 'next';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Personal pages and steps of a booking have nothing to offer a search engine.
      disallow: [
        '/mes-reservations',
        '/mes-favoris',
        '/profil',
        '/reserver',
        '/reinitialiser',
        '/email-verifie',
        '/chauffeur',
      ],
    },
    sitemap: `${site}/sitemap.xml`,
  };
}
