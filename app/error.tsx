'use client';

import { Failure } from '@/components/ui';

export default function Error({ error, reset }: { error: globalThis.Error; reset: () => void }) {
  return <Failure error={error} retry={reset} />;
}
