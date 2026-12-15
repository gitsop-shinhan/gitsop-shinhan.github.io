'use client';

import { ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/lib/providers/auth-provider';
import { SidebarPreferenceProvider } from '@/lib/providers/sidebar-preference-provider';
import { ThemeOverrideProvider } from '@/lib/providers/theme-override-provider';

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 0,
            gcTime: 0,
            retry: 1,
            refetchOnWindowFocus: true,
          },
          mutations: {
            retry: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeOverrideProvider>
        <AuthProvider>
          <SidebarPreferenceProvider>{children}</SidebarPreferenceProvider>
        </AuthProvider>
      </ThemeOverrideProvider>
    </QueryClientProvider>
  );
}
