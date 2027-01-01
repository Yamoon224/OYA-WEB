'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '@/lib/api/client';
import type { components, paths } from '@/lib/api/schema';

export type Ride = components['schemas']['Ride'];
export type Position = { latitude: number; longitude: number };
export type RideRequest = NonNullable<paths['/transport/rides']['post']['requestBody']>['content']['application/json'];
export type RideSecret = { id: string; token: string };

const open = (status?: Ride['status']) => status === undefined || status === 'requested' || status === 'accepted';

export function useNearbyTaxis(position: Position | null) {
  return useQuery({
    enabled: position !== null,
    queryKey: ['taxis', position],
    refetchInterval: 20_000,
    queryFn: async () =>
      (await unwrap(api.GET('/transport/taxis', { params: { query: position ?? { latitude: 0, longitude: 0 } } })))
        .data,
  });
}

export function useFares() {
  return useQuery({
    queryKey: ['fares'],
    queryFn: async () => (await unwrap(api.GET('/transport/fares'))).data,
  });
}

export function useRequestRide() {
  return useMutation({
    mutationFn: ({ key, body }: { key: string; body: RideRequest }) =>
      unwrap(api.POST('/transport/rides', { params: { header: { 'Idempotency-Key': key } }, body })),
  });
}

/** Followed until the driver answers, then until the end of the ride. */
export function useRide(ride: RideSecret | null) {
  return useQuery({
    enabled: ride !== null,
    queryKey: ['ride', ride?.id],
    refetchInterval: (query) => (open(query.state.data?.status) ? 5_000 : false),
    queryFn: async () =>
      (
        await unwrap(
          api.GET('/transport/rides/{id}', {
            params: { path: { id: ride?.id ?? '' }, header: { 'X-Ride-Token': ride?.token ?? '' } },
          }),
        )
      ).data,
  });
}

export function useCancelRide(ride: RideSecret) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      unwrap(
        api.POST('/transport/rides/{id}/cancel', {
          params: { path: { id: ride.id }, header: { 'X-Ride-Token': ride.token } },
        }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: ['ride', ride.id] }),
  });
}

export function useDriver(id: string, token: string) {
  const params = { path: { id }, header: { 'X-Driver-Token': token } };
  const client = useQueryClient();
  const key = ['driver', id, token];
  const store = (answer: { data: components['schemas']['DriverState'] }) => client.setQueryData(key, answer.data);

  return {
    state: useQuery({
      enabled: token !== '',
      queryKey: key,
      refetchInterval: 6_000,
      queryFn: async () => (await unwrap(api.GET('/transport/drivers/{id}', { params }))).data,
    }),
    update: useMutation({
      mutationFn: (body: { available?: boolean; latitude?: number; longitude?: number }) =>
        unwrap(api.PATCH('/transport/drivers/{id}', { params, body })),
      onSuccess: store,
    }),
    answer: useMutation({
      mutationFn: ({ ride, status }: { ride: string; status: 'accepted' | 'declined' | 'completed' }) =>
        unwrap(
          api.POST('/transport/drivers/{id}/rides/{ride}', {
            params: { path: { id, ride }, header: params.header },
            body: { status },
          }),
        ),
      onSuccess: store,
    }),
  };
}
