import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { SearchResults } from '@/features/catalog/SearchResults';

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <SearchResults />
    </Suspense>
  );
}
