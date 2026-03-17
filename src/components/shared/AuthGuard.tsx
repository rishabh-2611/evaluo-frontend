'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { ROUTES } from '@/config/constants';
import { UserRole } from '@/types';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const { user, clearUser, _hasHydrated } = useAuthStore();

  // Wait for Zustand to rehydrate from localStorage, then enforce auth.
  useEffect(() => {
    if (!_hasHydrated) return;
    if (!user) {
      clearUser();
      router.push(ROUTES.login);
      return;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.push(ROUTES.dashboard);
    }
  }, [_hasHydrated, user, allowedRoles, clearUser, router]);

  // Show spinner until the persisted store has been read.
  if (!_hasHydrated || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
