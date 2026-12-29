'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Resource } from '@/lib/api/types';
import { fill, t } from '@/lib/i18n';

/** A cover and up to four thumbnails; every photo opens full screen. */
export function Gallery({ resource }: { resource: Resource }) {
  const { photos } = resource;
  const [open, setOpen] = useState<number | null>(null);

  if (photos.length === 0) return null;
  const shown = photos.slice(0, photos.length >= 5 ? 5 : photos.length >= 3 ? 3 : 1);
  const layout = shown.length === 5 ? 'sm:grid-cols-4' : shown.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-1';

  return (
    <div className="relative">
      <ul className={`grid gap-2 overflow-hidden rounded-3xl sm:grid-rows-2 ${layout}`}>
        {shown.map((photo, index) => (
          <li
            key={photo.id}
            className={index === 0 ? `row-span-2 ${shown.length === 1 ? '' : 'sm:col-span-2'}` : 'hidden sm:block'}
          >
            <button
              type="button"
              className="block h-full w-full cursor-zoom-in"
              aria-label={fill(t.gallery.enlarge, { number: index + 1 })}
              onClick={() => setOpen(index)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={index === 0 ? resource.name : ''}
                className={`w-full object-cover hover:brightness-95 ${
                  index === 0 ? `h-full ${shown.length === 1 ? 'aspect-21/9' : 'aspect-4/3'}` : 'aspect-4/3 h-full'
                }`}
              />
            </button>
          </li>
        ))}
      </ul>
      {photos.length > 1 && (
        <button
          type="button"
          className="absolute right-3 bottom-3 min-h-11 rounded-full border border-muted/30 bg-background px-4 text-sm font-medium shadow-md"
          onClick={() => setOpen(0)}
        >
          {fill(t.gallery.all, { count: photos.length })}
        </button>
      )}
      {open !== null && <Lightbox resource={resource} start={open} close={() => setOpen(null)} />}
    </div>
  );
}

function Lightbox({ resource, start, close }: { resource: Resource; start: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(start);
  const { photos } = resource;
  const move = (step: number) => setIndex((current) => (current + step + photos.length) % photos.length);

  const touch = useRef(0);

  // A modal dialog traps the focus and closes with Escape.
  useEffect(() => {
    const element = dialog.current;
    if (element?.showModal) element.showModal();
    else element?.setAttribute('open', '');
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  };
  const button = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/15 px-4 text-white';

  return (
    <dialog
      ref={dialog}
      aria-label={resource.name}
      onClose={close}
      onKeyDown={onKeyDown}
      onTouchStart={(event) => (touch.current = event.touches[0]?.clientX ?? 0)}
      onTouchEnd={(event) => {
        // A horizontal swipe changes the photo.
        const distance = (event.changedTouches[0]?.clientX ?? 0) - touch.current;
        if (Math.abs(distance) > 50) move(distance > 0 ? -1 : 1);
      }}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col gap-4 bg-black/95 p-4 text-white"
    >
      <div className="flex items-center justify-between">
        <p aria-live="polite">{fill(t.gallery.position, { number: index + 1, count: photos.length })}</p>
        <button type="button" className={button} onClick={close}>
          {t.common.close}
        </button>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photos[index]?.url} alt={resource.name} className="min-h-0 flex-1 object-contain" />
      {photos.length > 1 && (
        <div className="flex justify-center gap-4">
          <button type="button" className={button} aria-label={t.gallery.previous} onClick={() => move(-1)}>
            ‹
          </button>
          <button type="button" className={button} aria-label={t.gallery.next} onClick={() => move(1)}>
            ›
          </button>
        </div>
      )}
    </dialog>
  );
}
