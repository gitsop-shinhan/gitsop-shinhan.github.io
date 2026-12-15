'use client';

import {
  useEffect,
  useRef } from 'react';
import { Button,
  Spin,
  Tabs,
  Typography,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import ReviewThreadList from '@/components/common/reviews/review-thread-list';
import { createDashboardActivityFeedScreenActions } from './actions';
import type { DashboardActivityFeedScreenActions } from './actions';
import type { DashboardActivityFeedScreenData } from './types';
import styles from './dashboard-activity-feed-screen.module.css';

export interface DashboardActivityFeedScreenProps {
  data: DashboardActivityFeedScreenData;
  actions: DashboardActivityFeedScreenActions;
}

const DEFAULT_ACTIONS = createDashboardActivityFeedScreenActions();
const { Title } = Typography;

export default function DashboardActivityFeedScreen({
  data,
  actions,
}: DashboardActivityFeedScreenProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreLockRef = useRef(false);
  const resolvedActions = actions ?? DEFAULT_ACTIONS;
  const primaryTabItems = data.primaryTabs.map((tab) => ({
    key: tab.key,
    label: tab.label,
  }));

  useEffect(() => {
    if (!data.infinite.isFetchingNextPage) {
      loadMoreLockRef.current = false;
    }
  }, [data.infinite.isFetchingNextPage]);

  useEffect(() => {
    const shouldAutoLoadMore = data.infinite.hasNextPage
      && !data.infinite.isInitialLoading
      && !data.infinite.isFetchingNextPage
      && !data.infinite.isLoadMoreError;
    if (!shouldAutoLoadMore) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (!entry?.isIntersecting || loadMoreLockRef.current) {
        return;
      }

      loadMoreLockRef.current = true;
      void resolvedActions.onLoadMore();
    }, {
      rootMargin: '240px 0px',
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [data.infinite.hasNextPage, data.infinite.isFetchingNextPage, data.infinite.isInitialLoading, data.infinite.isLoadMoreError, resolvedActions]);

  return (
    <div className={styles.screen}>
      <div className={styles.breadcrumbWrap}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
      </div>

      <Title level={2} className={styles.title}>{data.title}</Title>

      <Tabs
        activeKey={data.activePrimaryTab}
        items={primaryTabItems}
        onChange={(nextTab) => {
          void resolvedActions.onSelectPrimaryTab(nextTab as typeof data.activePrimaryTab);
        }}
      />

      {data.secondaryFilters && data.secondaryFilters.length > 0 ? (
        <div className={styles.secondaryFilters}>
          {data.secondaryFilters.map((filter) => {
            const selected = filter.key === data.activeSecondaryFilter;
            return (
              <button
                key={filter.key}
                type="button"
                className={selected ? styles.secondaryFilterActive : styles.secondaryFilter}
                onClick={() => {
                  void resolvedActions.onSelectSecondaryFilter?.(filter.key);
                }}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className={styles.panelWrap}>
        {data.panelStatus === 'loading' ? (
          <div className={styles.statusWrap}>
            <Spin />
          </div>
        ) : data.panelStatus === 'error' ? (
          <div className={styles.statusWrap}>
            <p className={styles.messageText}>{data.errorMessage}</p>
          </div>
        ) : (
          <ReviewThreadList
            threads={data.threads}
            inlineDiffContextByThreadId={data.inlineDiffContextByThreadId}
            initialCollapsedThreadById={data.initialCollapsedThreadById}
            mode="activity"
            variant="flat"
            emptyMessage={data.emptyMessage}
            emptyStateLayout="centered"
            currentUserCandidateIds={data.currentUserCandidateIds}
            activityRenderPreset="dashboardFeed"
            onActivityObjectClick={resolvedActions.onActivityObjectClick}
          />
        )}

        {data.infinite.isLoadMoreError ? (
          <div className={styles.loadMoreWrap}>
            <Button onClick={() => { void resolvedActions.onLoadMore(); }}>
              {data.retryLabel}
            </Button>
          </div>
        ) : null}

        {data.infinite.isFetchingNextPage ? (
          <div className={styles.loadMoreWrap}>
            <Spin size="small" />
          </div>
        ) : null}

        {data.infinite.hasNextPage ? (
          <div ref={sentinelRef} className={styles.loadMoreSentinel} aria-hidden />
        ) : null}
      </div>
    </div>
  );
}

export type { DashboardActivityFeedScreenActions } from './actions';
export type { DashboardActivityFeedScreenData, DashboardActivityFeedInfiniteState } from './types';
