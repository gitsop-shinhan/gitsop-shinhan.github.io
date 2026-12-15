'use client';

import {
  App as AntdApp,
  Button,
  Card,
  Tabs,
  Typography,
  Select,
  Flex,
  Empty,
  Input,
  Spin,
  Breadcrumb,
  theme,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import TabCountBadge from '@/components/common/tab-count-badge';
import { PlusOutlined, SearchOutlined, DownOutlined, UpOutlined } from '@/components/common/icons';
import { useRouter, useParams, usePathname, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useCallback } from 'react';
import { useFavorites } from '@/hooks/useFavorites';
import { useUserRole } from '@/hooks/useUserRole';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import { searchRepositories } from '@/demo/repositories';
import { buildCreateRepoRequestPath } from '@/lib/utils/group-route';
import { useRequestedProjects } from '../_hooks/useRequestedProjects';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import RepositoryListItem from './RepositoryListItem';
import RequestedRepoListItem from './RequestedRepoListItem';
import RepositoryParticipationEmptyState from './RepositoryParticipationEmptyState';
import SolPagination from '@/components/common/sol-pagination';
import {
  buildGroupsPageHref,
  buildGroupsRepositoryHref,
  buildGroupsTabHref,
  buildGroupsSearchHref,
  cancelRequestedGroupProject,
  formatGroupsRelativeTimeWithSuffix,
  PAGE_SIZE_FOR_GROUPS,
  parseGroupsPageParam,
} from './groups-page.runtime';
import styles from './GroupsPageContent.module.css';

const { Title, Text } = Typography;

const listCardStyles = { body: { padding: 0 } } as const;

type ButtonComponentTokens = {
  defaultColor?: string;
};

export default function GroupsPageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const tCommon = useTranslations('common');
  const tGroups = useTranslations('groups');
  const tNav = useTranslations('nav');
  const { message } = AntdApp.useApp();
  const { token } = theme.useToken();
  const { resolvedThemeMode } = useThemeOverride();
  const buttonComponentTokens: ButtonComponentTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Button
    : lightFigmaTokens.components.Button;
  const sortSelectIconColor = buttonComponentTokens.defaultColor ?? token.colorText;

  const { favoriteProjectIds, toggleFavorite } = useFavorites();
  const { isManager } = useUserRole();

  const resolveTab = useCallback((tab: string | null) => {
    if (tab === 'favorites') return 'favorites';
    if (tab === 'requested' && isManager) return 'requested';
    return 'all';
  }, [isManager]);

  const activeTab = resolveTab(searchParams.get('tab'));
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'created'>('recent');
  const isRequestedTab = activeTab === 'requested';
  const searchQuery = activeTab === 'all' ? searchParams.get('search') ?? '' : '';
  const { requestedProjects, requestedCount, isLoading: isRequestedLoading } = useRequestedProjects();
  const repositories = searchRepositories(searchQuery, sortBy);
  const sortedItems = activeTab === 'favorites'
    ? repositories.filter(repo => favoriteProjectIds.has(repo.projectId))
    : repositories;
  const total = isRequestedTab ? requestedCount : sortedItems.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE_FOR_GROUPS));
  const page = parseGroupsPageParam(searchParams.get('page'));
  const currentPage = page > totalPages ? 1 : page;
  const offset = (currentPage - 1) * PAGE_SIZE_FOR_GROUPS;
  const pageEnd = offset + PAGE_SIZE_FOR_GROUPS;

  const handleSearch = (value: string) => {
    const href = buildGroupsSearchHref({ pathname, searchParams, nextSearch: value });
    window.history.replaceState(null, '', href);
  };

  const handlePageChange = (nextPage: number) => {
    router.push(buildGroupsPageHref({ pathname, searchParams, nextPage }));
  };

  useEffect(() => {
    if (!isRequestedLoading && page > totalPages) {
      router.replace(buildGroupsPageHref({ pathname, searchParams, nextPage: 1 }));
    }
  }, [isRequestedLoading, page, totalPages, router, pathname, searchParams]);

  const cancelRequestedProjectMutation = useMutation({
    mutationFn: cancelRequestedGroupProject,
  });

  const handleTabChange = (nextTab: string) => {
    const resolvedTab = resolveTab(nextTab);
    router.push(buildGroupsTabHref({
      pathname,
      searchParams,
      nextTab: resolvedTab,
    }));
  };

  const tabItems = [
    {
      key: 'all',
      label: renderTabLabel('all', tGroups('all'), repositories.length),
    },
    {
      key: 'favorites',
      label: renderTabLabel('favorites', tGroups('favorites'), favoriteProjectIds.size),
    },
    ...(isManager
      ? [{
        key: 'requested',
        label: renderTabLabel('requested', tGroups('requestedRepos'), requestedCount),
      }]
      : []),
  ];

  const sortOptions = [
    { value: 'recent', label: tGroups('sortRecent') },
    { value: 'created', label: tGroups('sortCreated') },
  ];

  function renderTabLabel(key: string, label: string, count: number) {
    return (
      <Flex align="center" className={styles.tabLabel}>
        <span>{label}</span>
        <TabCountBadge
          count={count}
          active={activeTab === key}
          backgroundColor='var(--ant-color-fill)'
          textColor='var(--ant-color-text-secondary)'
        />
      </Flex>
    );
  }

  const createRepoRequestPath = buildCreateRepoRequestPath({ organizationCode });

  const handleCancelRequestedProject = useCallback(async (requestId: number) => {
    try {
      await cancelRequestedProjectMutation.mutateAsync(requestId);
      await queryClient.invalidateQueries({ queryKey: ['projectCreateInfolist'] });
      message.success(tGroups('requestCancelSuccess'));
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : tGroups('requestCancelFailed');
      message.error(errorMessage);
    }
  }, [cancelRequestedProjectMutation, message, queryClient, tGroups]);

  const shouldShowInitialEmptyState = activeTab === 'all' && !searchQuery && !repositories.length && !requestedCount;
  const pageTitle = tGroups('title');
  const solBreadcrumbItems = [{ label: pageTitle }];

  return (
    <div className={styles.screenViewport}>
      <div className={`${styles.screen} content-1064-fixed`}>
        <div className={styles.breadcrumb}>
          <Breadcrumb items={toAntdBreadcrumbItems(solBreadcrumbItems)} />
        </div>

        <Flex
          align="center"
          justify="space-between"
          className={`${styles.header} ${shouldShowInitialEmptyState ? styles.headerWithoutToolbar : styles.headerWithToolbar}`}
        >
          <Title level={2} className={styles.title}>
            {pageTitle}
          </Title>
          {isManager && (
            <Flex align="center" className={styles.headerActions}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  router.push(createRepoRequestPath);
                }}
              >
                {tGroups('createRepoRequest')}
              </Button>
            </Flex>
          )}
        </Flex>

        {!shouldShowInitialEmptyState ? (
          <div className={styles.toolbar}>
            <Tabs
              activeKey={activeTab}
              onChange={handleTabChange}
              items={tabItems}
              className={styles.tabs}
            />
            <div className={styles.toolbarControls}>
              <Select
                id="groups-sort-select"
                value={sortBy}
                onChange={(value) => {
                  setSortBy(value);
                  if (currentPage > 1) handlePageChange(1);
                }}
                options={sortOptions}
                className={styles.sortSelect}
                onOpenChange={setIsSortDropdownOpen}
                suffixIcon={isSortDropdownOpen
                  ? <UpOutlined style={{ fontSize: 16, color: sortSelectIconColor }} />
                  : <DownOutlined style={{ fontSize: 16, color: sortSelectIconColor }} />}
              />
              <div className={styles.searchInput}>
                <Input.Search
                  aria-label={tGroups('searchPlaceholder')}
                  placeholder={tGroups('searchPlaceholder')}
                  value={searchQuery}
                  allowClear
                  onChange={event => handleSearch(event.target.value)}
                  onSearch={handleSearch}
                  enterButton={<Button icon={<SearchOutlined />} aria-label={tNav('searchPlaceholder')} />}
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className={styles.contentArea}>
          {isRequestedTab && isRequestedLoading ? (
            <Flex justify="center" align="center" className={styles.loadingState}>
              <Spin size="large" />
            </Flex>
          ) : shouldShowInitialEmptyState ? (
            <RepositoryParticipationEmptyState
              descriptionLines={[
                tGroups('participationEmptyDescriptionLine1'),
                tGroups('participationEmptyDescriptionLine2'),
              ]}
            />
          ) : total === 0 ? (
            <Flex justify="center" align="center" className={styles.loadingState}>
              <Empty
                image={<RepositoryEmptyStateImage />}
                description={
                  <Text className={styles.emptyText}>
                    {isRequestedTab ? tGroups('noRequestedRepos') : tGroups('noResults')}
                  </Text>
                }
              />
            </Flex>
          ) : (
            <Flex vertical className={styles.listSection}>
              <Card className={styles.listCard} styles={listCardStyles}>
                {isRequestedTab ? requestedProjects.slice(offset, pageEnd).map(project => (
                  <RequestedRepoListItem
                    key={project.id}
                    project={project}
                    onCancelRequest={target => void handleCancelRequestedProject(target.id)}
                  />
                )) : sortedItems.slice(offset, pageEnd).map(repo => {
                  const project = {
                    id: repo.id,
                    name: repo.name,
                    parentGroupNm: repo.parentGroupNm,
                    groupNm: repo.groupNm,
                    createdAt: repo.created_at,
                    lastActivityAt: repo.last_activity_at,
                    starCount: 0,
                  };
                  return (
                    <RepositoryListItem
                      key={repo.id}
                      name={repo.name}
                      highlightQuery={searchQuery}
                      createdAtLabel={formatGroupsRelativeTimeWithSuffix({
                        date: project.createdAt, suffixKey: 'timeSuffixCreated', tCommon, tGroups,
                      })}
                      branchCount={repo.branchCnt}
                      mrCount={repo.mrCount}
                      isFavorited={favoriteProjectIds.has(repo.projectId)}
                      onClick={() => router.push(buildGroupsRepositoryHref({ organizationCode, project }))}
                      onToggleFavorite={event => toggleFavorite(event, project)}
                    />
                  );
                })}
              </Card>
              <SolPagination
                current={currentPage}
                pageSize={PAGE_SIZE_FOR_GROUPS}
                total={total}
                onChange={handlePageChange}
              />
            </Flex>
          )}
        </div>
      </div>
    </div>
  );
}
