'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api, unwrap } from '@/lib/api/client';

export interface SearchFilters {
  date: string;
  partySize: number;
  establishmentId?: number;
  type?: string;
}

export function useFilters() {
  return useQuery({
    queryKey: ['filters'],
    queryFn: async () => (await unwrap(api.GET('/filters'))).data,
    staleTime: 300_000,
  });
}

/** Resources of the catalogue, restricted to those still free on the date when one is given. */
export function useSearch(filters: SearchFilters) {
  return useQuery({
    queryKey: ['search', filters],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const common = { party_size: filters.partySize, establishment_id: filters.establishmentId, type: filters.type };
      const catalogue = (await unwrap(api.GET('/resources', { params: { query: { ...common, per_page: 50 } } }))).data;
      if (!filters.date) return catalogue.map((resource) => ({ resource, freeSlots: null as number | null }));

      const free = (await unwrap(api.GET('/search', { params: { query: { ...common, date: filters.date } } }))).data;
      const counts = new Map(free.map((entry) => [entry.resource_id, entry.available_slots]));
      return catalogue
        .filter((resource) => counts.has(resource.id))
        .map((resource) => ({ resource, freeSlots: counts.get(resource.id) ?? null }));
    },
  });
}

export function useResource(id: number) {
  return useQuery({
    queryKey: ['resource', id],
    queryFn: async () => (await unwrap(api.GET('/resources/{id}', { params: { path: { id } } }))).data,
  });
}

export function useAvailability(id: number, from: string, to: string, partySize: number) {
  return useQuery({
    queryKey: ['availability', id, from, to, partySize],
    enabled: from !== '' && to >= from,
    staleTime: 0,
    queryFn: async () =>
      (
        await unwrap(
          api.GET('/resources/{id}/availability', {
            params: { path: { id }, query: { from, to, party_size: partySize } },
          }),
        )
      ).data,
  });
}
