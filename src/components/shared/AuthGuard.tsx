'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { getMe } from '@/features/auth/auth.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { UserRole } from '@/types';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const { user, setUser, clearUser } = useAuthStore();

  const { isLoading, isError } = useQuery({
    queryKey: [QUERY_KEYS.me],
    queryFn: async () => {
      const me = await getMe();
      setUser(me);
      return me;
    },
    enabled: !user,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (isError) {
      clearUser();
      router.push(ROUTES.login);
    }
  }, [isError, clearUser, router]);

  useEffect(() => {
    if (
      user &&
      allowedRoles &&
      !allowedRoles.includes(user.role)
    ) {
      router.push(ROUTES.dashboard);
    }
  }, [user, allowedRoles, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
