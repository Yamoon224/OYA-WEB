import { Icon } from '@/components/ui/Icon';
import { fill, t } from '@/lib/i18n';

/** A rating out of five, read aloud as one sentence. */
export function Stars({ rating, className = 'size-4' }: { rating: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={fill(t.reviews.outOfFive, { rating: rating.toLocaleString('fr-FR') })}
      className="inline-flex gap-0.5 text-highlight"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" className={`${className} ${n <= Math.round(rating) ? 'fill-current' : ''}`} />
      ))}
    </span>
  );
}

/** Radio buttons behind the stars, so that the keyboard and screen readers work as usual. */
export function StarInput({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <fieldset>
      <legend className="font-medium">{t.reviews.yourRating}</legend>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-highlight has-focus-visible:outline-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name="rating"
              className="sr-only"
              checked={value === n}
              onChange={() => onChange(n)}
              required
            />
            <span className="sr-only">{fill(t.reviews.outOfFive, { rating: n })}</span>
            <Icon name="star" className={`size-8 ${n <= value ? 'fill-current' : ''}`} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
