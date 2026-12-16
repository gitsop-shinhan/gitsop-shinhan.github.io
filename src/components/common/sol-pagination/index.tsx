'use client';

import { useTranslations } from 'next-intl';

import { LeftOutlined, RightOutlined } from '@/components/common/icons';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import styles from './index.module.css';

const DEFAULT_WINDOW_SIZE = 5;

const clampPage = (page: number, totalPages: number) => {
  if (totalPages <= 0) {
    return 1;
  }

  if (page < 1) {
    return 1;
  }

  if (page > totalPages) {
    return totalPages;
  }

  return page;
};

export interface SolPaginationProps {
  current: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  disabled?: boolean;
  hideOnSinglePage?: boolean;
  align?: 'start' | 'center' | 'end';
  className?: string;
  windowSize?: number;
}

export default function SolPagination({
  current,
  pageSize,
  total,
  onChange,
  disabled = false,
  hideOnSinglePage = false,
  align = 'center',
  className,
  windowSize = DEFAULT_WINDOW_SIZE,
}: SolPaginationProps) {
  const t = useTranslations('common');
  const { resolvedThemeMode } = useThemeOverride();

  const totalPages = total > 0 ? Math.ceil(total / pageSize) : 0;

  if (totalPages === 0) {
    return null;
  }

  if (hideOnSinglePage && totalPages <= 1) {
    return null;
  }

  const safeWindowSize = Math.max(1, windowSize);
  const currentPage = clampPage(current, totalPages);
  const halfWindow = Math.floor(safeWindowSize / 2);
  let visibleStart = currentPage - halfWindow;
  let visibleEnd = visibleStart + safeWindowSize - 1;

  if (visibleStart < 1) {
    visibleStart = 1;
    visibleEnd = Math.min(totalPages, safeWindowSize);
  }

  if (visibleEnd > totalPages) {
    visibleEnd = totalPages;
    visibleStart = Math.max(1, visibleEnd - safeWindowSize + 1);
  }

  const pages = Array.from(
    { length: visibleEnd - visibleStart + 1 },
    (_, index) => visibleStart + index,
  );
  const isPrevDisabled = disabled || currentPage <= 1;
  const isNextDisabled = disabled || currentPage >= totalPages;
  const rootClassName = className ? `${styles.root} ${className}` : styles.root;

  return (
    <nav
      className={rootClassName}
      data-align={align}
      data-disabled={disabled ? 'true' : 'false'}
      data-theme-mode={resolvedThemeMode}
      aria-label={t('pagination')}
    >
      <button
        type="button"
        className={styles.item}
        aria-label={t('previousPage')}
        disabled={isPrevDisabled}
        onClick={() => onChange(currentPage - 1)}
      >
        <LeftOutlined className={styles.icon} />
      </button>

      {pages.map((page) => {
        const isActive = page === currentPage;

        return (
          <button
            key={page}
            type="button"
            className={styles.item}
            data-active={isActive ? 'true' : 'false'}
            aria-current={isActive ? 'page' : undefined}
            disabled={disabled}
            onClick={() => {
              if (page !== currentPage) {
                onChange(page);
              }
            }}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        className={styles.item}
        aria-label={t('nextPage')}
        disabled={isNextDisabled}
        onClick={() => onChange(currentPage + 1)}
      >
        <RightOutlined className={styles.icon} />
      </button>
    </nav>
  );
}
