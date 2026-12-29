import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { publicResource } from '@/lib/api/public';
import { ResourceView } from '@/features/booking/ResourceView';

/** Title, summary and picture of the resource, for search engines and shared links. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const data = await publicResource(id);
  if (!data) return {};
  const description = data.description?.slice(0, 160) ?? undefined;
  return {
    title: data.name,
    description,
    alternates: { canonical: `/ressources/${id}` },
    openGraph: {
      title: data.name,
      description,
      url: `/ressources/${id}`,
      ...(data.photos[0] ? { images: [data.photos[0].url] } : {}),
    },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Suspense fallback={<Loading />}>
      <ResourceView id={id} />
    </Suspense>
  );
}
