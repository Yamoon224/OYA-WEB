import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { ResourceView } from '@/features/booking/ResourceView';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Suspense fallback={<Loading />}>
      <ResourceView id={Number(id)} />
    </Suspense>
  );
}
