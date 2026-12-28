'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '@/lib/api/client';

export function useUpdateProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; phone: string | null; marketing_consent: boolean }) =>
      unwrap(api.PATCH('/me', { body })),
    onSuccess: ({ user }) => client.setQueryData(['me'], user),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { current_password: string; password: string }) => unwrap(api.PUT('/me/password', { body })),
  });
}

export function useExportData() {
  return useMutation({
    mutationFn: () => unwrap(api.GET('/me/export')),
    onSuccess: (data) => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'mes-donnees.json';
      link.click();
      URL.revokeObjectURL(url);
    },
  });
}

export function useDeleteAccount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (password: string) => unwrap(api.DELETE('/me', { body: { password } })),
    onSuccess: () => {
      client.clear();
      client.setQueryData(['me'], null);
    },
  });
}
