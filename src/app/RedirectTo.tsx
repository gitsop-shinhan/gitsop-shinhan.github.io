'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RedirectTo({ path }: { path: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(path + window.location.search + window.location.hash);
  }, [path, router]);
  return null;
}
