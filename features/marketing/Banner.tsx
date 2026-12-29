import Link from 'next/link';

/** A promotional image with its message; the dark veil keeps the text readable on any photo. */
export function Banner({
  image,
  title,
  text,
  action,
  wide = false,
  className = '',
}: {
  image: string;
  title: string;
  text: string;
  action?: { label: string; href: string };
  /** A full width banner: from the tablet up, the button stands on the right. */
  wide?: boolean;
  className?: string;
}) {
  return (
    <aside className={`relative isolate flex overflow-hidden rounded-3xl shadow-card ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/${image}.webp`} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div
        className={`flex w-full flex-col items-start justify-center gap-5 bg-linear-to-r from-black/85 via-black/65 to-black/25 p-6 text-white sm:p-10 ${
          wide ? 'md:flex-row md:items-center md:justify-between md:gap-10' : ''
        }`}
      >
        <div className="space-y-3">
          <h2 className="max-w-md text-2xl font-bold sm:text-3xl">{title}</h2>
          <p className="max-w-md">{text}</p>
        </div>
        {action && (
          <Link
            href={action.href}
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-white font-bold text-[#222222] shadow-lift hover:bg-white/90 ${
              wide ? 'min-h-16 w-full px-12 text-xl md:w-auto' : 'min-h-14 px-8 text-lg'
            }`}
          >
            {action.label}
          </Link>
        )}
      </div>
    </aside>
  );
}
