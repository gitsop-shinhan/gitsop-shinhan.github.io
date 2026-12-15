'use client';

import { type CSSProperties } from 'react';
import { Button, Spin } from 'antd';
import { useTranslations } from 'next-intl';
import ReviewThreadList from '@/components/common/reviews/review-thread-list';
import type { DashboardActivityThreadPanelProps } from './types';
import styles from './dashboard-activity-thread-panel.module.css';

const joinClassNames = (...tokens: Array<string | undefined | null | false>) => tokens.filter(Boolean).join(' ');

export default function DashboardActivityThreadPanel({
  title,
  status = 'ready',
  threads = [],
  inlineDiffContextByThreadId,
  initialCollapsedThreadById,
  emptyMessage,
  errorMessage,
  viewAllLabel,
  currentUserCandidateIds,
  className,
  actions,
}: DashboardActivityThreadPanelProps) {
  const tDashboard = useTranslations('dashboard');
  const tActivity = useTranslations('activity');
  const tCommon = useTranslations('common');
  const resolvedTitle = title ?? tDashboard('activity.title');
  const resolvedEmptyMessage = emptyMessage ?? tActivity('noActivity');
  const resolvedErrorMessage = errorMessage ?? tCommon('error.description');
  const resolvedViewAllLabel = viewAllLabel ?? tDashboard('activity.viewAll');

  const activityThemeStyleOverrides: CSSProperties & Record<string, string> = {
    ['--activity-color-bg-container' as string]: 'var(--color-bg-container)',
    ['--activity-color-bg-subtle' as string]: 'var(--color-bg-container)',
  };

  return (
    <div className={joinClassNames(styles.root, className)}>
      <div className={joinClassNames(styles.header, !resolvedTitle && styles.headerWithoutTitle)}>
        {resolvedTitle ? (
          <span className={styles.title}>{resolvedTitle}</span>
        ) : null}
        <div className={styles.filters}>
          {actions?.onViewAll ? (
            <Button
              type="default"
              shape="round"
              className={styles.actionButton}
              data-cursor-tip="activity"
              onClick={() => {
                void actions.onViewAll?.();
              }}
            >
              {resolvedViewAllLabel}
            </Button>
          ) : null}
        </div>
      </div>
      <div className={styles.panel}>
        {status === 'loading' ? (
          <div className={styles.statusWrap}>
            <Spin />
          </div>
        ) : status === 'error' ? (
          <div className={styles.statusWrap}>
            <p className={styles.messageText}>{resolvedErrorMessage}</p>
          </div>
        ) : (
          <ReviewThreadList
            threads={threads}
            inlineDiffContextByThreadId={inlineDiffContextByThreadId}
            initialCollapsedThreadById={initialCollapsedThreadById}
            mode="activity"
            variant="flat"
            emptyMessage={resolvedEmptyMessage}
            currentUserCandidateIds={currentUserCandidateIds}
            activityRenderPreset="dashboardHome"
            activityThemeStyleOverrides={activityThemeStyleOverrides}
            onActivityObjectClick={actions?.onActivityObjectClick}
          />
        )}
      </div>
    </div>
  );
}

export type { DashboardActivityThreadPanelProps, DashboardActivityThreadPanelStatus } from './types';
export type { DashboardActivityThreadPanelActions } from './actions';
