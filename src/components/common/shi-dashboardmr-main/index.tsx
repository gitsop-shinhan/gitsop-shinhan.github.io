'use client';

import { ArrowRightOutlined } from '@/components/common/icons';
import styles from './index.module.css';

interface ShiDashboardMrMainItem {
  label: string;
  value: string;
}

export interface ShiDashboardMrMainProps {
  title: string;
  count: string;
  items: ShiDashboardMrMainItem[];
  onCardClick?: () => void;
  onArrowClick?: () => void;
  className?: string;
}

export default function ShiDashboardMrMain({
  title,
  count,
  items,
  onCardClick,
  onArrowClick,
  className,
}: ShiDashboardMrMainProps) {
  return (
    <div
      data-dashboardmr-card="main"
      className={`${styles.card} ${className ?? ''}`}
      onClick={onCardClick}
      style={{ cursor: onCardClick ? 'pointer' : undefined }}
    >
      <div className={styles.head}>
        <div className={styles.headLeft}>
          <span className={styles.title}>{title}</span>
          <span className={styles.count}>{count}</span>
        </div>
        <button
          type="button"
          className={styles.arrowButton}
          data-dashboardmr-arrow="true"
          onClick={(e) => {
            e.stopPropagation();
            onArrowClick?.();
          }}
        >
          <ArrowRightOutlined />
        </button>
      </div>
      <div className={styles.body}>
        <div className={styles.stats}>
          {items.map((item, i) => (
            <div key={`${item.label}-${i}`} className={styles.statItemWrap}>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>{item.label}</span>
                <span className={styles.statValue}>{item.value}</span>
              </div>
              {i < items.length - 1 && <span className={styles.statDivider} aria-hidden />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
