'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DASHBOARD_PATH } from '@/demo/team';
import { useAuth } from '@/lib/providers/auth-provider';

export default function Home() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) router.replace(user ? DASHBOARD_PATH : '/login');
  }, [isLoading, router, user]);

  return null;
}
