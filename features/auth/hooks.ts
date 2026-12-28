'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, unwrap } from '@/lib/api/client';

/** null means signed out. */
export function useUser() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return (await unwrap(api.GET('/me'))).user;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; password: string }) => unwrap(api.POST('/auth/login', { body })),
    onSuccess: (session) => client.setQueryData(['me'], session.user),
  });
}

export function useRegister() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      marketing_consent?: boolean;
    }) => unwrap(api.POST('/auth/register', { body })),
    onSuccess: (session) => client.setQueryData(['me'], session.user),
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST('/auth/logout')),
    onSuccess: () => {
      client.clear();
      client.setQueryData(['me'], null);
    },
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: (email: string) => unwrap(api.POST('/auth/forgot-password', { body: { email } })) });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (body: { email: string; token: string; password: string }) =>
      unwrap(api.POST('/auth/reset-password', { body })),
  });
}

export function useResendVerification() {
  return useMutation({ mutationFn: () => unwrap(api.POST('/auth/email/resend')) });
}

/** Only same-site paths may be used as a return address. */
export function safeReturnPath(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')
    ? value
    : '/mes-reservations';
}
