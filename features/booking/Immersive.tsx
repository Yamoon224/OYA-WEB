'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { Resource } from '@/lib/api/types';
import { t } from '@/lib/i18n';
import type { Viewer } from './scene';

type View = Resource['views'][number];

const title = (view: View) => `${t.views[view.kind]}${view.label ? ` : ${view.label}` : ''}`;

/** One button per panorama or 3D model of the resource; nothing when there is none. */
export function Immersive({ resource }: { resource: Resource }) {
  const [open, setOpen] = useState<View | null>(null);

  if (resource.views.length === 0) return null;

  return (
    <>
      <ul className="flex flex-wrap gap-3">
        {resource.views.map((view) => (
          <li key={view.id}>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-muted/30 bg-background px-4 font-medium shadow-card hover:bg-surface"
              onClick={() => setOpen(view)}
            >
              <Icon name={view.kind === 'model' ? 'cube' : 'panorama'} />
              {title(view)}
            </button>
          </li>
        ))}
      </ul>
      {open && <ViewerDialog view={open} name={resource.name} close={() => setOpen(null)} />}
    </>
  );
}

const moves: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

function ViewerDialog({ view, name, close }: { view: View; name: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const element = dialog.current;
    if (element?.showModal) element.showModal();
    else element?.setAttribute('open', '');
  }, []);

  // The 3D library is only downloaded when a view is opened.
  useEffect(() => {
    let closed = false;
    import('./scene')
      .then(async (scene) => {
        if (!stage.current) return;
        const created = await scene[view.kind](stage.current, view.url);
        if (closed) return created.dispose();
        viewer.current = created;
        setState('ready');
      })
      .catch(() => !closed && setState('failed'));

    return () => {
      closed = true;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [view]);

  const press = (key: string) => {
    const move = moves[key];
    if (move) viewer.current?.turn(...move);
    else viewer.current?.zoom(key === '+' ? -1 : 1);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!moves[event.key] && event.key !== '+' && event.key !== '-') return;
    event.preventDefault();
    press(event.key);
  };
  const button = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/15 px-4 text-white';
  const controls = [
    ['←', t.views.left, 'ArrowLeft'],
    ['→', t.views.right, 'ArrowRight'],
    ['↑', t.views.up, 'ArrowUp'],
    ['↓', t.views.down, 'ArrowDown'],
    ['+', t.views.closer, '+'],
    ['−', t.views.further, '-'],
  ] as const;

  return (
    <dialog
      ref={dialog}
      aria-label={`${name}, ${title(view)}`}
      onClose={close}
      onKeyDown={onKeyDown}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col gap-3 bg-neutral-950 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-white"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold">
          {name} · {title(view)}
        </p>
        <button type="button" className={button} onClick={close}>
          {t.common.close}
        </button>
      </div>
      <div
        ref={stage}
        role="img"
        tabIndex={0}
        aria-label={t.views.help}
        className="min-h-0 flex-1 cursor-grab overflow-hidden rounded-2xl active:cursor-grabbing"
      />
      {state !== 'ready' && (
        <p role="status" className="text-center">
          {state === 'failed' ? t.views.failed : t.common.loading}
        </p>
      )}
      <p className="text-center text-sm text-white/80">{t.views.help}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {controls.map(([symbol, label, key]) => (
          <button key={label} type="button" className={button} aria-label={label} onClick={() => press(key)}>
            {symbol}
          </button>
        ))}
      </div>
    </dialog>
  );
}
