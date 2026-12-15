'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Table,
  Flex,
  Spin,
  Empty,
  Button,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useInfiniteQuery, useQueries, useQuery } from '@tanstack/react-query';
import { FolderOutlined, ShiIconFileList } from '@/components/common/icons';
import {
  getApiClient,
  getGitProjectsProjectIdRepositoryBlobsHashRaw,
  getGitProjectsProjectIdRepositoryFilesFilePathRaw,
} from '@/services/apis';
import { useTranslations } from 'next-intl';
import type { TreeFile } from '@/types/repository';
import { getRelativeTime } from '@/lib/utils/date';
import { buildRepositoryBlobHref } from '@/lib/utils/repository-file-route';
import { sortRepositoryFiles } from '@/hooks/useRepositoryTree';
import { useRepoParams } from '@/hooks/useRepoParams';
import { useFilePathContext } from '@/hooks/useFilePathContext';
import MarkdownViewer from '@/components/common/markdown-viewer';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import {
  getRepositoryEntryLatestCommit,
  type RepositoryLatestCommit,
} from '@/services/repository-entry-history-api';
import {
  fetchRepositoryTreePage,
  getRepositoryTreeInfiniteQueryKey,
  REPOSITORY_TREE_STALE_TIME,
} from '@/services/repository-tree-api';
import styles from './page.module.css';

const FILES_PAGE_SIZE = 30;

function getFileRowKey(record: TreeFile) {
  return record.path || record.id || record.name || '';
}

export default function RepoFilesPage() {
  const router = useRouter();
  const { projectId, basePath } = useRepoParams();
  const {
    currentBranch,
    currentPath,
    currentSha,
    currentTag,
    buildQuery,
  } = useFilePathContext();
  const tRepo = useTranslations('repository');
  const tCommon = useTranslations('common');
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreLockRef = useRef(false);

  const {
    data: filesPages,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: getRepositoryTreeInfiniteQueryKey(
      projectId,
      currentBranch,
      currentPath,
      currentSha,
      FILES_PAGE_SIZE,
    ),
    queryFn: ({ pageParam }) =>
      fetchRepositoryTreePage({
        projectId,
        branchName: currentBranch,
        sha: currentSha,
        path: currentPath,
        page: typeof pageParam === 'number' ? pageParam : 1,
        perPage: FILES_PAGE_SIZE,
      }),
    enabled: projectId > 0,
    staleTime: REPOSITORY_TREE_STALE_TIME,
    refetchOnWindowFocus: false,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });

  const files = useMemo(
    () => filesPages?.pages.flatMap((page) => page.files) ?? [],
    [filesPages?.pages],
  );

  const shouldAutoLoadMore = Boolean(hasNextPage)
    && !isLoading
    && !isFetchingNextPage
    && !isFetchNextPageError;

  useEffect(() => {
    if (!isFetchingNextPage) {
      loadMoreLockRef.current = false;
    }
  }, [isFetchingNextPage]);

  useEffect(() => {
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
      void fetchNextPage();
    }, { rootMargin: '240px 0px' });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchNextPage, shouldAutoLoadMore]);

  const readmeFile = files.find(
    (f) => f.name?.toLowerCase() === 'readme.md',
  );

  const readmePath = currentPath ? `${currentPath}/README.md` : 'README.md';
  const isRepositoryRoot = !currentPath;

  const { data: readmeDataByHash } = useQuery({
    queryKey: ['repositoryBlob', projectId, readmeFile?.id],
    queryFn: () =>
      getGitProjectsProjectIdRepositoryBlobsHashRaw(getApiClient(), {
        pathParams: { projectId, hash: readmeFile?.id || '' },
      }),
    enabled: projectId > 0 && isRepositoryRoot && Boolean(readmeFile?.id),
  });

  const { data: readmeRawContent } = useQuery({
    queryKey: ['repositoryFileRaw', projectId, readmePath, currentBranch, currentSha ?? ''],
    queryFn: () =>
      getGitProjectsProjectIdRepositoryFilesFilePathRaw(getApiClient(), {
        pathParams: { projectId, filePath: readmePath },
        query: {
          ...(currentBranch ? { branchName: currentBranch } : {}),
          ...(currentSha ? { sha: currentSha } : {}),
        },
      }),
    enabled: projectId > 0 && isRepositoryRoot && !readmeFile?.id,
  });

  const readmeContent = readmeDataByHash?.result?.file ?? readmeRawContent;

  const sortedFiles = useMemo(() => sortRepositoryFiles(files), [files]);

  const latestCommitQueries = useQueries({
    queries: sortedFiles.map((file) => ({
      queryKey: [
        'repositoryEntryLatestCommit',
        projectId,
        currentBranch,
        currentSha ?? '',
        file.type,
        getFileRowKey(file),
      ],
      queryFn: () =>
        getRepositoryEntryLatestCommit({
          projectId,
          branchName: currentBranch,
          sha: currentSha,
          path: file.path || file.name || '',
          type: file.type,
        }),
      enabled: projectId > 0 && !file.blame?.commitVo && Boolean(file.path || file.name),
      staleTime: 0,
    })),
  });

  const latestCommitByKey = useMemo(() => {
    const map = new Map<string, {
      commit?: RepositoryLatestCommit;
      isLoading: boolean;
    }>();

    sortedFiles.forEach((file, index) => {
      const query = latestCommitQueries[index];
      map.set(getFileRowKey(file), {
        commit: file.blame?.commitVo ?? query?.data,
        isLoading: Boolean(query?.isLoading && !query?.data),
      });
    });

    return map;
  }, [sortedFiles, latestCommitQueries]);

  const columns: ColumnsType<TreeFile> = [
    {
      title: tRepo('fileName'),
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: TreeFile) => (
        <div className={styles.fileNameCell}>
          {record.type === 'tree' ? (
            <FolderOutlined className={`${styles.fileIcon} ${styles.folderIcon}`} style={{ fontSize: 16 }} />
          ) : (
            <ShiIconFileList className={`${styles.fileIcon} ${styles.fileIconDefault}`} style={{ fontSize: 16 }} />
          )}
          <span>{name}</span>
        </div>
      ),
    },
    {
      title: tRepo('lastCommitMessage'),
      key: 'lastCommitMessage',
      width: 580,
      render: (_: unknown, record: TreeFile) => {
        const latestCommit = latestCommitByKey.get(getFileRowKey(record));
        if (latestCommit?.isLoading) {
          return <Spin size="small" />;
        }

        const commit = latestCommit?.commit;
        const label = commit?.title || commit?.message || '-';
        if (!commit?.id) return <span className={styles.lastCommitText}>{label}</span>;

        return (
          <Link
            className={styles.lastCommitText}
            href={`${basePath}/commits/${encodeURIComponent(commit.id)}${buildQuery()}`}
            prefetch={false}
            onClick={event => event.stopPropagation()}
          >
            {label}
          </Link>
        );
      },
    },
    {
      title: tRepo('lastUpdate'),
      key: 'lastUpdate',
      width: 200,
      render: (_: unknown, record: TreeFile) => {
        const latestCommit = latestCommitByKey.get(getFileRowKey(record));
        if (latestCommit?.isLoading) {
          return <Spin size="small" />;
        }

        const date = latestCommit?.commit?.committed_date;
        return (
          <span className={styles.lastUpdateText}>
            {date ? getRelativeTime(date, tRepo) : '-'}
          </span>
        );
      },
    },
  ];

  if (isLoading) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (files.length === 0 && !isLoading) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Empty image={(<RepositoryEmptyStateImage />)} description={tRepo('noFiles')} />
      </Flex>
    );
  }

  return (
    <div>
      <div
        className={styles.fileTable}
        style={
          isFetching && !isFetchingNextPage
            ? { opacity: 0.5, pointerEvents: 'none', transition: 'opacity 0.2s' }
            : undefined
        }
      >
        <Table
          columns={columns}
          dataSource={sortedFiles}
          rowKey={getFileRowKey}
          pagination={false}
          tableLayout="fixed"
          size="middle"
          showHeader
          onRow={(record) => ({
            style: { cursor: 'pointer' },
            onClick: () => {
              if (record.type === 'tree') {
                router.push(`${basePath}${buildQuery(record.path)}`);
              } else {
                router.push(
                  buildRepositoryBlobHref({
                    basePath,
                    branchName: currentBranch,
                    filePath: record.path || record.name || '',
                    queryString: buildQuery(),
                  }),
                );
              }
            },
          })}
        />
      </div>

      {isFetchNextPageError ? (
        <div className={styles.loadMoreWrap}>
          <Button size='small' onClick={() => { void fetchNextPage(); }}>
            {tCommon('retry')}
          </Button>
        </div>
      ) : null}

      {isFetchingNextPage ? (
        <div className={styles.loadMoreWrap}>
          <Spin size='small' />
        </div>
      ) : null}

      {hasNextPage ? (
        <div ref={sentinelRef} className={styles.loadMoreSentinel} aria-hidden />
      ) : null}

      {readmeContent && !currentPath ? (
        <div className={styles.readmeSection}>
          <section className={styles.readmePanel} aria-label='README'>
            <div className={styles.readmeHeader}>
              {readmeFile?.name || 'README.md'}
            </div>
            <div className={styles.readmeBody}>
              <MarkdownViewer
                content={readmeContent || ''}
                linkContext={{
                  basePath,
                  currentFilePath: readmeFile?.path || readmeFile?.name || 'README.md',
                  currentBranch,
                  currentTag: currentTag ?? undefined,
                  currentSha: currentSha ?? undefined,
                }}
                imageContext={{ projectId }}
              />
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
