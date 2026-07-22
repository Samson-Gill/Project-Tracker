'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { refreshSession } from '@/services/auth';
import { useAuthStore } from '@/store/authStore';
import { useAuthHydration } from '../hooks/useAuthHydration';
import { AuthLoadingScreen } from './AuthLoadingScreen';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const hydrated = useAuthHydration();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    let cancelled = false;

    async function verifySession() {
      if (accessToken) {
        if (!cancelled) {
          setIsAuthenticated(true);
          setIsChecking(false);
        }
        return;
      }

      const token = await refreshSession();

      if (cancelled) {
        return;
      }

      if (token) {
        setIsAuthenticated(true);
        setIsChecking(false);
        return;
      }

      router.replace(ROUTES.login);
    }

    void verifySession();

    return () => {
      cancelled = true;
    };
  }, [hydrated, accessToken, router]);

  if (!hydrated || isChecking) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
