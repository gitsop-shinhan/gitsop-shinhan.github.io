import type { ReactNode } from 'react';
import LoginThemeBoundary from './_components/LoginThemeBoundary';

export default function LoginLayout({ children }: { children: ReactNode }) {
  return <LoginThemeBoundary>{children}</LoginThemeBoundary>;
}
