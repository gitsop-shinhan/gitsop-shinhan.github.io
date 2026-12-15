import { sitePath } from '@/lib/utils/site-path';
import type { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import type { CSSProperties } from 'react';
import { createElement } from 'react';

export interface BreadcrumbItemInput {
  label: string;
  href?: string;
  onClick?: () => void;
}

const breadcrumbLabelStyle: CSSProperties = {
  maxWidth: 300,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  display: 'inline-block',
  verticalAlign: 'bottom',
};

export function toAntdBreadcrumbItems(items: BreadcrumbItemInput[]): ItemType[] {
  return items.map((item) => {
    const onClick = item.href ? undefined : item.onClick;
    const title = createElement(
      'span',
      { style: { ...breadcrumbLabelStyle, cursor: onClick ? 'pointer' : 'inherit' } },
      item.label,
    );

    return {
      title,
      href: item.href && sitePath(item.href),
      onClick: onClick ? () => onClick() : undefined,
    };
  });
}
