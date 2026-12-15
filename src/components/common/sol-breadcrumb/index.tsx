'use client';

import { Breadcrumb } from 'antd';
import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';

export type SolBreadcrumbItem = BreadcrumbItemInput;

interface SolBreadcrumbProps {
  items: SolBreadcrumbItem[];
  className?: string;
}

export default function SolBreadcrumb({
  items,
  className,
}: SolBreadcrumbProps) {
  return <Breadcrumb className={className} items={toAntdBreadcrumbItems(items)} />;
}
