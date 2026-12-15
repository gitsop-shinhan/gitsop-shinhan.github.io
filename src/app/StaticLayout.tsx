import type { ReactNode } from 'react';

// A server boundary for generateStaticParams around interactive pages.
export default function StaticLayout({ children }: { children: ReactNode }) {
  return children;
}
