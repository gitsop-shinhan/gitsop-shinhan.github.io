'use client';

import { useLayoutEffect } from 'react';
import type { ReactNode } from 'react';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';

export default function LoginThemeBoundary({ children }: { children: ReactNode }) {
  const { setRouteThemeMode } = useThemeOverride();

  useLayoutEffect(() => {
    setRouteThemeMode('light');
    document.documentElement.style.colorScheme = 'light';

    return () => {
      setRouteThemeMode(null);
      document.documentElement.style.removeProperty('color-scheme');
    };
  }, [setRouteThemeMode]);

  return children;
}
