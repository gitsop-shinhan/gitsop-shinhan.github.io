'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties } from 'react';
import { CalendarOutlined,
  DownOutlined,
  PlusOutlined } from '@/components/common/icons';
import {
  Alert,
  Button,
  Empty,
  Select,
  Spin,
  Tabs,
  Typography,
  message,
  Breadcrumb,
  theme,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import type { TabsProps } from 'antd';
import { useTranslations } from 'next-intl';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import CommonStatusTag from '@/components/common/shi-tag/status';
import TabCountBadge from '@/components/common/tab-count-badge';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import type { ProjectListScreenActions } from './actions';
import ProjectListSearchBuilder from './project-list-search-builder';
import type {
  PmsProjectRow,
  PmsProjectStatus,
  PmsProjectTabKey,
  PmsRequestedProjectAction,
  PmsRequestedStatus,
  ProjectListStatusFilter,
  ProjectListScreenData,
} from './types';
import { isAllProjectRow, isRequestedProjectRow } from './types';
import {
  pmsProjectStatusToTone,
  pmsRequestedStatusToTone,
} from '@/lib/utils/status-tag';
import { BasicModal } from '@/components/layout';
import styles from './project-list-screen.module.css';

export interface ProjectListScreenProps {
  data: ProjectListScreenData;
  actions: ProjectListScreenActions;
}

const { Text, Title } = Typography;

type ButtonComponentTokens = {
  defaultColor?: string;
};

type CardComponentTokens = {
  colorBgContainer?: string;
  colorBorderSecondary?: string;
};

const formatProjectPeriod = (startDate: string, endDate: string) => {
  if (startDate === '-' && endDate === '-') {
    return '-';
  }

  if (startDate === '-') {
    return endDate;
  }

  if (endDate === '-') {
    return startDate;
  }

  return `${startDate} ~ ${endDate}`;
};

const isScrollableElement = (element: HTMLElement) => {
  const { overflowY, overflow } = window.getComputedStyle(element);
  return [overflowY, overflow].some((value) => ['auto', 'scroll', 'overlay'].includes(value));
};

const findScrollObserverRoot = (element: HTMLElement): HTMLElement | null => {
  let current = element.parentElement;

  while (current) {
    if (isScrollableElement(current)) {
      return current;
    }
    current = current.parentElement;
  }

  return null;
};

const RequestedStatusBadge = ({
  status,
  label,
}: {
  status: PmsRequestedStatus;
  label: string;
}) => {
  return (
    <CommonStatusTag
      label={label}
      tone={pmsRequestedStatusToTone(status)}
    />
  );
};

const ProjectLifecycleStatusBadge = ({
  status,
  label,
}: {
  status: PmsProjectStatus;
  label: string;
}) => {
  return (
    <CommonStatusTag
      label={label}
      tone={pmsProjectStatusToTone(status)}
    />
  );
};

const renderProjectPeriod = (startDate: string, endDate: string) => {
  return (
    <div className={styles.periodWrap}>
      <CalendarOutlined className={styles.periodIcon} color="var(--ant-color-icon, #8c98aa)" />
      <Text type="secondary" className={styles.metaText}>
        {formatProjectPeriod(startDate, endDate)}
      </Text>
    </div>
  );
};

export default function ProjectListScreen({ data, actions }: ProjectListScreenProps) {
  const t = useTranslations('repository.projectPage.list');
  const tCommon = useTranslations('common');
  const [messageApi, contextHolder] = message.useMessage();
  const { token } = theme.useToken();
  const { resolvedThemeMode } = useThemeOverride();
  const buttonComponentTokens: ButtonComponentTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Button
    : lightFigmaTokens.components.Button;
  const cardComponentTokens: CardComponentTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Card
    : lightFigmaTokens.components.Card;
  const pageBackgroundColor = token.colorBgBase
    ?? (resolvedThemeMode === 'dark' ? darkFigmaTokens.token.colorBgBase : lightFigmaTokens.token.colorBgBase);
  const listSurfaceBackgroundColor = 'transparent';
  const listSurfaceBorderColor = token.colorBorderSecondary
    ?? cardComponentTokens.colorBorderSecondary
    ?? token.colorBorder;
  const screenViewportStyle = useMemo<CSSProperties>(() => ({
    backgroundColor: pageBackgroundColor,
  }), [pageBackgroundColor]);
  const listSurfaceStyle = useMemo<CSSProperties>(() => ({
    backgroundColor: listSurfaceBackgroundColor,
    borderColor: listSurfaceBorderColor,
  }), [listSurfaceBackgroundColor, listSurfaceBorderColor]);
  const statusFilterIconColor = buttonComponentTokens.defaultColor ?? token.colorText;
  const statusFilterSuffixIcon = useMemo(
    () => <DownOutlined style={{ color: statusFilterIconColor }} />,
    [statusFilterIconColor],
  );

  const [activeTab, setActiveTab] = useState<PmsProjectTabKey>(data.activeTab);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<ProjectListStatusFilter>(
    data.selectedStatusFilter,
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreLockRef = useRef(false);

  useEffect(() => {
    setActiveTab(data.activeTab);
  }, [data.activeTab]);

  useEffect(() => {
    setSelectedStatusFilter(data.selectedStatusFilter);
  }, [data.selectedStatusFilter]);

  useEffect(() => {
    loadMoreLockRef.current = false;
  }, [
    data.activeTab,
    data.infinite.hasNextPage,
    data.infinite.isLoadMoreError,
    data.rows.length,
    data.searchCriteria,
    data.selectedStatusFilter,
  ]);

  const shouldAutoLoadMore = data.infinite.hasNextPage
    && !data.infinite.isInitialLoading
    && !data.infinite.isFetchingNextPage
    && !data.infinite.isLoadMoreError;

  useEffect(() => {
    if (!shouldAutoLoadMore) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observerRoot = findScrollObserverRoot(sentinel);

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (!entry?.isIntersecting || loadMoreLockRef.current) {
        return;
      }

      loadMoreLockRef.current = true;
      void Promise.resolve(actions.onLoadMore()).catch((error: unknown) => {
        loadMoreLockRef.current = false;
        const errorMessage = error instanceof Error ? error.message : t('actionFailed');
        messageApi.error(errorMessage);
      });
    }, {
      root: observerRoot,
      rootMargin: '220px 0px',
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [actions, messageApi, shouldAutoLoadMore, t]);

  const runAction = useCallback(async (runner: () => Promise<void> | void) => {
    try {
      await runner();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('actionFailed');
      messageApi.error(errorMessage);
    }
  }, [messageApi, t]);

  const handleStatusFilterChange = (nextStatus: ProjectListStatusFilter) => {
    setSelectedStatusFilter(nextStatus);
    void runAction(() => actions.onChangeStatusFilter(nextStatus));
  };

  const tabItems = useMemo<TabsProps['items']>(() => {
    return data.tabs.map((tab) => ({
      key: tab.key,
      label: (
        <span className={styles.tabLabel}>
          <span>{tab.label}</span>
          <TabCountBadge
            count={tab.count}
            active={activeTab === tab.key}
            className={styles.tabCountBadge}
          />
        </span>
      ),
    }));
  }, [activeTab, data.tabs]);

  const projectStatusLabelMap = useMemo<Record<PmsProjectStatus, string>>(() => ({
    scheduled: t('status.scheduled'),
    in_progress: t('status.inProgress'),
    completed: t('status.completed'),
  }), [t]);

  const requestedStatusLabelMap = useMemo<Record<PmsRequestedStatus, string>>(() => ({
    approved: t('requestedStatus.approved'),
    pending: t('requestedStatus.pending'),
    rejected: t('requestedStatus.rejected'),
    cancelled: t('requestedStatus.cancelled'),
  }), [t]);

  const requestedActionLabelMap = useMemo<Record<PmsRequestedProjectAction, string>>(() => ({
    cancel_request: t('actions.cancelRequest'),
    view_reason: t('actions.viewReason'),
  }), [t]);

  const statusFilterOptions = useMemo(() => {
    return [
      {
        label: t('tabs.all'),
        value: 'all',
      },
      ...data.statusFilterOptions.map((option) => ({
        label: option.label,
        value: option.value,
      })),
    ];
  }, [data.statusFilterOptions, t]);

  const isRequestedTab = data.canManageProjects && activeTab === 'requested';
  const rows: PmsProjectRow[] = isRequestedTab
    ? data.rows
      .filter(isRequestedProjectRow)
      .filter((row) => row.requestedStatus !== 'cancelled')
    : data.rows.filter(isAllProjectRow);

  const reasonModalTitle = data.reasonModal.kind === 'cancelled'
    ? t('cancelReasonTitle')
    : t('rejectReasonTitle');
  const reasonText = data.reasonModal.reason?.trim() || t('reasonEmpty');

  return (
    <div className={styles.screenViewport} style={screenViewportStyle}>
      {contextHolder}

      <div className={`${styles.screen} content-1604-fixed`}>
        <div className={styles.breadcrumbWrap}>
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
        </div>

        <div className={styles.headerRow}>
          <Title level={2} className={styles.pageTitle}>{data.title}</Title>
          {data.canManageProjects ? (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                void runAction(actions.onCreateProjectRequest);
              }}
            >
              {data.createButtonLabel}
            </Button>
          ) : null}
        </div>

        <div className={styles.controlRow}>
          {data.canManageProjects ? (
            <Tabs
              items={tabItems}
              activeKey={activeTab}
              onChange={(nextKey) => {
                const nextTab = (nextKey as PmsProjectTabKey) || 'all';
                setActiveTab(nextTab);
                void runAction(() => actions.onChangeTab(nextTab));
              }}
              className={styles.tabs}
            />
          ) : null}

          <div className={styles.controlActions}>
            {data.statusFilterOptions.length > 0 ? (
              <Select
                value={selectedStatusFilter}
                options={statusFilterOptions}
                className={styles.statusFilter}
                suffixIcon={statusFilterSuffixIcon}
                onChange={(value) => {
                  handleStatusFilterChange(value as ProjectListStatusFilter);
                }}
              />
            ) : null}

            <ProjectListSearchBuilder
              className={styles.searchInput}
              placeholder={data.searchPlaceholder}
              initialCriteria={data.searchCriteria}
              suggestions={data.searchSuggestions}
              searchAriaLabel={tCommon('search')}
              onSubmit={(criteria) => runAction(() => actions.onSearch(criteria))}
            />
          </div>
        </div>

        <div className={styles.listSurface} style={listSurfaceStyle}>
          {data.errorMessage ? (
            <Alert
              type="error"
              showIcon
              title={data.errorMessage}
              className={styles.errorAlert}
            />
          ) : null}

          {data.infinite.isInitialLoading ? (
            <div className={styles.centerState}>
              <Spin />
            </div>
          ) : rows.length === 0 ? (
            <div className='page-empty-state'>
              <Empty image={(<RepositoryEmptyStateImage />)} description={data.emptyDescription} />
            </div>
          ) : (
            <div className={styles.list} role='list'>
              {rows.map((row) => (
                <div key={row.key} className={styles.listItem} role='listitem'>
                  <div className={styles.listItemInner}>
                    <button
                      type="button"
                      className={styles.summaryButton}
                      onClick={() => {
                        void runAction(() => actions.onSelectProject(row));
                      }}
                    >
                      <Text type="secondary" className={styles.projectIdText}>
                        {row.projectId}
                      </Text>
                      <div className={styles.projectTitleRow}>
                        <Text className={styles.projectNameText}>{row.projectName}</Text>
                        {isRequestedProjectRow(row) ? (
                          <RequestedStatusBadge
                            status={row.requestedStatus}
                            label={requestedStatusLabelMap[row.requestedStatus]}
                          />
                        ) : isAllProjectRow(row) ? (
                          <ProjectLifecycleStatusBadge
                            status={row.status}
                            label={projectStatusLabelMap[row.status]}
                          />
                        ) : null}
                      </div>
                    </button>

                    {isRequestedProjectRow(row) ? (
                      row.requestedStatus === 'approved' ? (
                        renderProjectPeriod(row.startDate ?? '-', row.endDate ?? '-')
                      ) : (
                        <div className={styles.requestedMeta}>
                          <Text type="secondary" className={`${styles.metaText} ${styles.requestedTimeText}`}>
                            {row.requestedAtLabel ?? '-'}
                          </Text>
                          {row.actionType ? (
                            <Button
                              className={styles.requestedActionButton}
                              onClick={() => {
                                void runAction(() => actions.onRequestedProjectAction(row, row.actionType!));
                              }}
                            >
                              {requestedActionLabelMap[row.actionType]}
                            </Button>
                          ) : null}
                        </div>
                      )
                    ) : isAllProjectRow(row) ? renderProjectPeriod(row.startDate, row.endDate) : null}
                  </div>
                </div>
              ))}
            </div>
          )}

          {data.infinite.isLoadMoreError ? (
            <div className={styles.loadMoreWrap}>
              <Button
                onClick={() => {
                  void runAction(actions.onLoadMore);
                }}
              >
                {tCommon('retry')}
              </Button>
            </div>
          ) : null}

          {data.infinite.isFetchingNextPage ? (
            <div className={styles.loadMoreWrap}>
              <Spin />
            </div>
          ) : null}

          {data.infinite.hasNextPage ? (
            <div ref={sentinelRef} className={styles.loadMoreSentinel} aria-hidden />
          ) : null}
        </div>
      </div>

      <BasicModal
        open={data.reasonModal.open}
        title={reasonModalTitle}
        onCancel={() => {
          void runAction(actions.onCloseReasonModal);
        }}
        footer={(
          <BasicModal.CancelButton
            onClick={() => {
              void runAction(actions.onCloseReasonModal);
            }}
          >
            {tCommon('close')}
          </BasicModal.CancelButton>
        )}
      >
        {data.reasonModal.isLoading ? (
          <div className={styles.centerState}>
            <Spin />
          </div>
        ) : data.reasonModal.errorMessage ? (
          <Alert
            type="error"
            showIcon
            title={data.reasonModal.errorMessage || t('reasonLoadFailed')}
          />
        ) : (
          <div className={styles.modalReasonText}>
            {reasonText}
          </div>
        )}
      </BasicModal>
    </div>
  );
}
