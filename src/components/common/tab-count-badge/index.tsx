'use client';

import { Badge } from 'antd';
import styles from './tab-count-badge.module.css';

export interface TabCountBadgeProps {
  count: number;
  active?: boolean;
  className?: string;
  overflowCount?: number;
  showZero?: boolean;
  backgroundColor?: string;
  textColor?: string;
}

export default function TabCountBadge({
  count,
  active = false,
  className,
  overflowCount = 999,
  showZero = true,
  backgroundColor,
  textColor,
}: TabCountBadgeProps) {
  const rootClassName = [styles.root, className].filter(Boolean).join(' ');

  return (
    <Badge
      count={count}
      overflowCount={overflowCount}
      showZero={showZero}
      className={rootClassName}
      styles={{
        indicator: {
          minWidth: 'var(--ant-badge-indicator-height)',
          height: 'var(--ant-badge-indicator-height)',
          boxShadow: 'none',
          fontSize: 'var(--ant-badge-text-font-size)',
          lineHeight: 'var(--ant-badge-indicator-height)',
          background: active
            ? 'var(--ant-color-tag-bg-primary)'
            : 'var(--ant-color-fill-tertiary)',
          color: active
            ? 'var(--ant-color-primary)'
            : 'var(--ant-color-text-tertiary)',
          ...(backgroundColor ? { background: backgroundColor } : {}),
          ...(textColor ? { color: textColor } : {}),
        },
      }}
    />
  );
}
