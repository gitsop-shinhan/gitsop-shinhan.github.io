'use client';

import type { MouseEvent as ReactMouseEvent } from 'react';
import { Card, Empty, Flex, Spin, Typography } from 'antd';
import { useTranslations } from 'next-intl';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import type { NormalizedProject } from '@/types/project';
import type { StatusTagTone } from '@/lib/types/status-tag';
import {
  getRepositorySearchGroupCountKey,
  type RepositorySearchGroupResultItem,
} from '@/lib/repository-search';
import SolPagination from '@/components/common/sol-pagination';
import GroupListItem from './GroupListItem';
import RepositoryListItem from './RepositoryListItem';
import styles from './GroupSearchResults.module.css';

const { Text, Title } = Typography;

const resultCardStyles = { body: { padding: 0 } } as const;

export interface GroupSearchResultsProps {
  query: string;
  repositories: NormalizedProject[];
  groups: RepositorySearchGroupResultItem[];
  repositoryStats: Record<number, { branchCount: number; mrCount: number }>;
  groupProjectCounts: Record<string, number | null>;
  favoriteProjectIds: Set<string>;
  repositoryPagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number) => void;
  };
  groupPagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number) => void;
  };
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRepositoryClick: (project: NormalizedProject) => void;
  onGroupClick: (group: RepositorySearchGroupResultItem) => void;
  onToggleRepositoryFavorite: (
    event: ReactMouseEvent,
    project: NormalizedProject,
  ) => void;
  onToggleGroupFavorite: (
    event: ReactMouseEvent,
    group: RepositorySearchGroupResultItem,
  ) => void;
  formatCreatedAtLabel: (date: string) => string;
  getRepositoryStatusTag?: (project: NormalizedProject) => { label: string; tone: StatusTagTone } | undefined;
}

export default function GroupSearchResults({
  query,
  repositories,
  groups,
  repositoryStats,
  groupProjectCounts,
  favoriteProjectIds,
  repositoryPagination,
  groupPagination,
  isLoading = false,
  isError = false,
  errorMessage,
  onRepositoryClick,
  onGroupClick,
  onToggleRepositoryFavorite,
  onToggleGroupFavorite,
  formatCreatedAtLabel,
  getRepositoryStatusTag,
}: GroupSearchResultsProps) {
  const tGroups = useTranslations('groups');

  if (isLoading) {
    return (
      <Flex justify="center" align="center" className={styles.state}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (isError) {
    return (
      <Flex justify="center" align="center" className={styles.state}>
        <Empty
          image={(<RepositoryEmptyStateImage />)}
          description={
            <Text className={styles.emptyText}>
              {errorMessage || tGroups('noResults')}
            </Text>
          }
        />
      </Flex>
    );
  }

  return (
    <div className={styles.root}>
      <section className={styles.section}>
        <Title level={4} className={styles.sectionTitle}>
          {tGroups('searchRepositoryResultsTitle', { query })}
        </Title>
        <Card className={styles.card} styles={resultCardStyles}>
          {repositories.length > 0 ? (
            repositories.map((project) => (
              <RepositoryListItem
                key={`${project.id}-${project.parentGroupNm}-${project.groupNm}-${project.name}`}
                name={project.name}
                highlightQuery={query}
                parentGroupNm={project.parentGroupNm}
                groupNm={project.groupNm}
                createdAtLabel={formatCreatedAtLabel(project.createdAt)}
                branchCount={repositoryStats[project.id]?.branchCount ?? '-'}
                mrCount={repositoryStats[project.id]?.mrCount ?? '-'}
                isFavorited={favoriteProjectIds.has(String(project.id))}
                onClick={() => onRepositoryClick(project)}
                onToggleFavorite={(event) => onToggleRepositoryFavorite(event, project)}
                statusTag={getRepositoryStatusTag?.(project)}
              />
            ))
          ) : (
            <Flex justify="center" align="center" className={styles.cardEmptyState}>
              <Empty
                image={(<RepositoryEmptyStateImage />)}
                description={
                  <Text className={styles.emptyText}>
                    {tGroups('noResults')}
                  </Text>
                }
              />
            </Flex>
          )}

          {repositoryPagination && repositoryPagination.total > 0 ? (
            <div className={styles.pagination}>
              <SolPagination
                current={repositoryPagination.current}
                pageSize={repositoryPagination.pageSize}
                total={repositoryPagination.total}
                onChange={repositoryPagination.onChange}
                align="center"
              />
            </div>
          ) : null}
        </Card>
      </section>

      <section className={styles.section}>
        <Title level={4} className={styles.sectionTitle}>
          {tGroups('searchGroupResultsTitle', { query })}
        </Title>
        <Card className={styles.card} styles={resultCardStyles}>
          {groups.length > 0 ? (
            groups.map((group) => (
              <GroupListItem
                key={`${group.type}-${group.id}`}
                name={group.name}
                highlightQuery={query}
                variant={group.type === 'rootGroup' ? 'root' : 'sub'}
                projectCount={groupProjectCounts[getRepositorySearchGroupCountKey(group)] ?? 0}
                isFavorited={favoriteProjectIds.has(String(group.id))}
                onClick={() => onGroupClick(group)}
                onToggleFavorite={(event) => onToggleGroupFavorite(event, group)}
              />
            ))
          ) : (
            <Flex justify="center" align="center" className={styles.cardEmptyState}>
              <Empty
                image={(<RepositoryEmptyStateImage />)}
                description={
                  <Text className={styles.emptyText}>
                    {tGroups('noResults')}
                  </Text>
                }
              />
            </Flex>
          )}

          {groupPagination && groupPagination.total > 0 ? (
            <div className={styles.pagination}>
              <SolPagination
                current={groupPagination.current}
                pageSize={groupPagination.pageSize}
                total={groupPagination.total}
                onChange={groupPagination.onChange}
                align="center"
              />
            </div>
          ) : null}
        </Card>
      </section>
    </div>
  );
}
