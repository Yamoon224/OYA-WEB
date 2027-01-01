'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Loading } from '@/components/ui';
import { t } from '@/lib/i18n';

const pages = ['/connexion', '/inscription', '/mot-de-passe-oublie'];

/** An account form in a bottom sheet, over the page that asked for it, as on the phone application. */
export function AuthSheet({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  // Next keeps the slot after leaving for another page: the sheet then has to go by itself.
  if (!pages.includes(path)) return null;

  return (
    <Dialog title={title} onClose={() => router.back()}>
      <p className="mb-6 text-muted">{subtitle}</p>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </Dialog>
  );
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const grabbed = useRef<number | null>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="auth-sheet-title"
      className="sheet mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-background text-text shadow-lift backdrop:bg-black/50"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A press on the dimmed page lands on the dialog itself, never on what it holds.
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className="px-6 pb-8 sm:px-8">
        {/* Dragging the handle down closes the sheet. */}
        <div
          aria-hidden
          className="flex h-8 cursor-grab touch-none items-center justify-center"
          onPointerDown={(event) => {
            grabbed.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            if (grabbed.current !== null && event.clientY - grabbed.current > 60) onClose();
            grabbed.current = null;
          }}
        >
          <span className="h-1.5 w-12 rounded-full bg-muted/40" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <h2 id="auth-sheet-title" className="text-2xl font-bold">
            {title}
          </h2>
          <button
            type="button"
            aria-label={t.common.close}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-xl hover:bg-surface"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
