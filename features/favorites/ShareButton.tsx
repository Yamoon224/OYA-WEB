'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { Resource } from '@/lib/api/types';
import { t } from '@/lib/i18n';

/** The share sheet of the device when it has one, otherwise the link is copied. */
export function ShareButton({ resource }: { resource: Resource }) {
  const [message, setMessage] = useState('');

  const share = async () => {
    const url = `${window.location.origin}/ressources/${resource.id}`;
    try {
      if (navigator.share) await navigator.share({ title: resource.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage(t.share.copied);
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === 'AbortError')) setMessage(`${t.share.failed} ${url}`);
    }
  };

  return (
    <>
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-3 font-medium hover:bg-surface"
        onClick={() => void share()}
      >
        <Icon name="share" />
        <span className="underline">{t.share.button}</span>
      </button>
      <span role="status" className="text-sm break-all text-muted">
        {message}
      </span>
    </>
  );
}
