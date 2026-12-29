'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/features/auth/hooks';
import { api, unwrap } from '@/lib/api/client';
import type { Resource } from '@/lib/api/types';

export function useFavorites() {
  const user = useUser();
  return useQuery({
    queryKey: ['favorites'],
    enabled: !!user.data,
    queryFn: async () => (await unwrap(api.GET('/me/favorites'))).data,
  });
}

/** The heart fills at once; the list is put back if the API refuses. */
export function useToggleFavorite() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ resource, saved }: { resource: Resource; saved: boolean }) => {
      const params = { path: { id: resource.id } };
      return unwrap(saved ? api.DELETE('/me/favorites/{id}', { params }) : api.PUT('/me/favorites/{id}', { params }));
    },
    onMutate: async ({ resource, saved }) => {
      await client.cancelQueries({ queryKey: ['favorites'] });
      const before = client.getQueryData<Resource[]>(['favorites']);
      client.setQueryData<Resource[]>(['favorites'], (list = []) =>
        saved ? list.filter((r) => r.id !== resource.id) : [resource, ...list],
      );
      return { before };
    },
    onError: (_error, _variables, context) => client.setQueryData(['favorites'], context?.before),
    onSettled: () => client.invalidateQueries({ queryKey: ['favorites'] }),
  });
}
