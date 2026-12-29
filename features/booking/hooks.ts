'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '@/lib/api/client';
import type { Draft } from './draft';

export function useCreateBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (draft: Draft) =>
      (
        await unwrap(
          api.POST('/bookings', {
            params: { header: { 'Idempotency-Key': draft.key } },
            body: {
              resource_id: draft.resourceId,
              party_size: draft.partySize,
              starts_at: draft.startsAt,
              start_date: draft.startDate,
              end_date: draft.endDate,
            },
          }),
        )
      ).data,
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['bookings'] });
      void client.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: ['bookings', id],
    queryFn: async () => (await unwrap(api.GET('/bookings/{id}', { params: { path: { id } } }))).data,
  });
}

export function useMyBookings(page: number) {
  return useQuery({
    queryKey: ['bookings', 'mine', page],
    queryFn: () => unwrap(api.GET('/me/bookings', { params: { query: { page } } })),
  });
}

export function useCancelBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.POST('/bookings/{id}/cancel', { params: { path: { id } }, body: {} })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useReschedule() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, startsAt }: { id: string; startsAt: string }) =>
      unwrap(api.POST('/bookings/{id}/reschedule', { params: { path: { id } }, body: { starts_at: startsAt } })),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['bookings'] });
      void client.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}
