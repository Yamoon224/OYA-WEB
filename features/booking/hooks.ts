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

export function useBooking(id: string, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['bookings', id],
    queryFn: async () => (await unwrap(api.GET('/bookings/{id}', { params: { path: { id } } }))).data,
  });
}

export interface Contact {
  name: string;
  email: string;
  phone: string;
}

/** Booking without an account: the answer carries the secret that manages it. */
export function useCreateGuestBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ draft, contact }: { draft: Draft; contact: Contact }) =>
      unwrap(
        api.POST('/guest/bookings', {
          params: { header: { 'Idempotency-Key': draft.key } },
          body: {
            resource_id: draft.resourceId,
            party_size: draft.partySize,
            starts_at: draft.startsAt,
            start_date: draft.startDate,
            end_date: draft.endDate,
            customer_name: contact.name,
            customer_email: contact.email,
            customer_phone: contact.phone,
          },
        }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: ['availability'] }),
  });
}

export function useGuestBooking(id: string, token: string) {
  return useQuery({
    enabled: token !== '',
    queryKey: ['guest-booking', id, token],
    queryFn: async () =>
      (
        await unwrap(
          api.GET('/guest/bookings/{id}', { params: { path: { id }, header: { 'X-Booking-Token': token } } }),
        )
      ).data,
  });
}

export function useCancelGuestBooking(id: string, token: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      unwrap(
        api.POST('/guest/bookings/{id}/cancel', {
          params: { path: { id }, header: { 'X-Booking-Token': token } },
          body: {},
        }),
      ),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['guest-booking', id] });
      void client.invalidateQueries({ queryKey: ['availability'] });
    },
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
