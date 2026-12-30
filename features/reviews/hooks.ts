'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '@/lib/api/client';

export const reviewsPerPage = 6;

export function useReviews(id: string, page = 1) {
  return useQuery({
    queryKey: ['reviews', id, page],
    queryFn: async () =>
      unwrap(
        api.GET('/resources/{id}/reviews', { params: { path: { id }, query: { page, per_page: reviewsPerPage } } }),
      ),
    placeholderData: keepPreviousData,
  });
}

/** What I wrote and whether I may write; only asked when signed in. */
export function useMyReview(id: string, signedIn: boolean) {
  return useQuery({
    queryKey: ['my-review', id],
    queryFn: async () => (await unwrap(api.GET('/me/reviews/{id}', { params: { path: { id } } }))).data,
    enabled: signedIn,
  });
}

export function useSaveReview(id: string) {
  const client = useQueryClient();
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['reviews', id] }),
      client.invalidateQueries({ queryKey: ['my-review', id] }),
    ]);

  return {
    save: useMutation({
      mutationFn: (body: { rating: number; comment: string }) =>
        unwrap(api.PUT('/me/reviews/{id}', { params: { path: { id } }, body })),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: () => unwrap(api.DELETE('/me/reviews/{id}', { params: { path: { id } } })),
      onSuccess: refresh,
    }),
  };
}
