'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Pagination } from '@/components/ui/Pagination';
import { Button, Failure, Loading, Notice } from '@/components/ui';
import { useUser } from '@/features/auth/hooks';
import { formatDate } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import { reviewsPerPage, useMyReview, useReviews, useSaveReview } from './hooks';
import { StarInput, Stars } from './Stars';

/** The average and the number of reviews, beside the title of a resource. */
export function RatingSummary({ resourceId }: { resourceId: string }) {
  const summary = useReviews(resourceId).data?.summary;
  if (!summary || summary.average === null) return null;

  return (
    <a href="#avis" className="inline-flex min-h-11 items-center gap-2 font-bold underline">
      <Stars rating={summary.average} />
      {summary.average.toLocaleString('fr-FR')} · {countLabel(summary.count)}
    </a>
  );
}

const countLabel = (count: number) => fill(count > 1 ? t.reviews.many : t.reviews.one, { count });

export function Reviews({ resourceId }: { resourceId: string }) {
  const [page, setPage] = useState(1);
  const reviews = useReviews(resourceId, page);

  return (
    <section id="avis" className="scroll-mt-28 space-y-5 border-t border-muted/20 pt-8">
      <h2 className="text-xl font-bold">{t.reviews.title}</h2>
      {reviews.isPending && <Loading />}
      {reviews.error && <Failure error={reviews.error} retry={() => void reviews.refetch()} />}
      {reviews.data && reviews.data.summary.average === null && <p className="text-muted">{t.reviews.none}</p>}
      {reviews.data && reviews.data.summary.average !== null && (
        <>
          <div className="flex flex-wrap items-center gap-8 rounded-2xl border border-muted/20 bg-background p-5 shadow-card">
            <div className="text-center">
              <p className="text-5xl font-bold">{reviews.data.summary.average.toLocaleString('fr-FR')}</p>
              <Stars rating={reviews.data.summary.average} className="size-5" />
              <p className="text-sm text-muted">{countLabel(reviews.data.summary.count)}</p>
            </div>
            <ul className="min-w-48 flex-1 space-y-1">
              {[5, 4, 3, 2, 1].map((rating) => {
                const total = reviews.data.summary.distribution[rating - 1] ?? 0;

                return (
                  <li key={rating} className="flex items-center gap-3 text-sm">
                    <span className="w-14">{fill(t.reviews.stars, { rating })}</span>
                    <span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-muted/20">
                      <span
                        className="block h-full bg-highlight"
                        style={{ width: `${(total / reviews.data.summary.count) * 100}%` }}
                      />
                    </span>
                    <span className="w-8 text-right">{total}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {reviews.data.data.map((review) => (
              <li
                key={review.id}
                className="space-y-2 rounded-2xl border border-muted/20 bg-background p-5 shadow-card"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent/10 font-bold text-accent"
                  >
                    {review.author.charAt(0)}
                  </span>
                  <p>
                    <span className="block font-bold">{review.author}</span>
                    <span className="block text-sm text-muted">{formatDate(review.created_at, 'UTC')}</span>
                  </p>
                </div>
                <Stars rating={review.rating} />
                <p className="whitespace-pre-line">{review.comment}</p>
              </li>
            ))}
          </ul>
          <Pagination page={page} pages={Math.ceil(reviews.data.meta.total / reviewsPerPage)} onChange={setPage} />
        </>
      )}
      <WriteReview resourceId={resourceId} />
    </section>
  );
}

function WriteReview({ resourceId }: { resourceId: string }) {
  const user = useUser();
  const mine = useMyReview(resourceId, !!user.data);

  if (user.data === null) {
    return (
      <p>
        <Link
          href={`/connexion?retour=${encodeURIComponent(`/ressources/${resourceId}`)}`}
          className="inline-flex min-h-11 items-center font-bold text-accent"
        >
          {t.reviews.signIn}
        </Link>
      </p>
    );
  }
  if (!mine.data) return mine.error ? <Failure error={mine.error} /> : null;
  if (mine.data.refusal) {
    return (
      <Notice>
        {mine.data.refusal === 'review_email_not_verified' ? t.reviews.confirmEmail : t.reviews.stayFirst}
      </Notice>
    );
  }

  return <ReviewForm resourceId={resourceId} existing={mine.data.review} />;
}

function ReviewForm({
  resourceId,
  existing,
}: {
  resourceId: string;
  existing: { rating: number; comment: string } | null;
}) {
  const { save, remove } = useSaveReview(resourceId);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? '');

  return (
    <form
      className="space-y-3 rounded-2xl border border-muted/20 bg-background p-5 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ rating, comment: comment.trim() });
      }}
    >
      <h3 className="text-lg font-bold">{existing ? t.reviews.edit : t.reviews.write}</h3>
      <StarInput value={rating} onChange={setRating} />
      <label className="block space-y-1">
        <span className="block font-medium">{t.reviews.comment}</span>
        <textarea
          className="w-full rounded-xl border border-muted/50 bg-background p-3"
          rows={4}
          minLength={10}
          maxLength={2000}
          placeholder={t.reviews.placeholder}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />
        <span className="block text-sm text-muted">{t.reviews.publicNotice}</span>
      </label>
      {save.error && <Notice tone="error">{save.error.message}</Notice>}
      {save.isSuccess && <Notice tone="success">{t.reviews.saved}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {t.reviews.publish}
        </Button>
        {existing && (
          <Button
            variant="secondary"
            disabled={remove.isPending}
            onClick={() =>
              remove.mutate(undefined, {
                onSuccess: () => {
                  setRating(0);
                  setComment('');
                  save.reset();
                },
              })
            }
          >
            {t.reviews.remove}
          </Button>
        )}
      </div>
    </form>
  );
}
