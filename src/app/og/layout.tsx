import type { ReactNode } from 'react';
import { DEMO_ORGANIZATION } from '@/demo/team';
import DemoLayout from './DemoLayout';

export function generateStaticParams() {
  return [{ organizationCode: DEMO_ORGANIZATION }];
}

export default function OrganizationRoutes({ children }: { children: ReactNode }) {
  return <DemoLayout>{children}</DemoLayout>;
}
