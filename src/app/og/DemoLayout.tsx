'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/providers/auth-provider';
import { buildLoginUrlWithCallback } from '@/lib/utils/callback-url';

export default function DemoLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname().replace(/\/$/, '');

  useEffect(() => {
    if (isLoading || user) return;
    const { search } = window.location;
    router.replace(buildLoginUrlWithCallback(pathname === '/og' ? null : pathname + search));
  }, [isLoading, pathname, router, user]);

  return user ? children : null;
}
