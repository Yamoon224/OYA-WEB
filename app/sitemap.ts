import type { MetadataRoute } from 'next';
import { publicResources } from '@/lib/api/public';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/ressources', '/transport', '/mentions-legales', '/cgu', '/confidentialite', '/cookies'];
  const resources = ((await publicResources()) ?? []).map((r) => `/ressources/${r.id}`);
  return [...pages, ...resources].map((path) => ({ url: `${site}${path}` }));
}
