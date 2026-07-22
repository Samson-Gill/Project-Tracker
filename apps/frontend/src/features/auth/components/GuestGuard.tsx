'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/authStore';
import { useAuthHydration } from '../hooks/useAuthHydration';
import { AuthLoadingScreen } from './AuthLoadingScreen';

interface GuestGuardProps {
  children: React.ReactNode;
}

export function GuestGuard({ children }: GuestGuardProps) {
  const router = useRouter();
  const hydrated = useAuthHydration();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (accessToken) {
      router.replace(ROUTES.dashboard);
      return;
    }

    setIsChecking(false);
  }, [hydrated, accessToken, router]);

  if (!hydrated || isChecking) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
