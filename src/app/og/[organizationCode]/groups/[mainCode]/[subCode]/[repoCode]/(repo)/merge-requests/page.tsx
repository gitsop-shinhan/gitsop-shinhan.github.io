'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueries } from '@tanstack/react-query';
import { Button, Flex, Input, Spin, Tabs } from 'antd';
import TabCountBadge from '@/components/common/tab-count-badge';
import { PlusOutlined, SearchOutlined } from '@/components/common/icons';
import type { MergeRequestState, ApprovalStatus, PipelineStatus } from '@/types/merge-request';
import SolPagination from '@/components/common/sol-pagination';
import { TableMR } from '@/components';
import type { MRTableRow } from '@/components';
import { createTableMRActions } from '@/components/merge-requests/table-mr/actions';
import { useTranslations } from 'next-intl';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  getApiClient,
  getGitProjectsProjectIdMergeRequestsHist,
  getGitMergeRequestsRequestIdApprover,
  getGitProjectsMergeReviewsCnt,
  getBuildPipelineProjectId,
} from '@/services/apis';
import { MR_APPROVE_STATUS, MR_STATUS } from '@/lib/constants/mr-status';
import { getRelativeTime } from '@/lib/utils/date';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import { isRinoSecEnabled } from '@/lib/utils/merge-request-plugins';
import {
  getApprovedApproverCount,
  getApproverInfo,
  getRequestedApproverCount,
} from '@/lib/utils/merge-request-dashboard';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';
import {
  parseTableMRUpdatedAtSortState,
  serializeTableMRUpdatedAtSortState,
  toggleTableMRUpdatedAtSortState,
} from '@/lib/merge-requests/table-mr-controls';
import styles from './page.module.css';

// ---------------------------------------------------------------------------
// API 응답 → MRTableRow 변환
// ---------------------------------------------------------------------------

interface MrHistItem {
  mrInfoSeq?: number;
  mergeRequestIid?: string;
  prjId?: string;
  prjNm?: string;
  mrTitle?: string;
  mrStatus?: string;
  approveStatus?: string;
  sourceBranchNm?: string;
  targetBranchNm?: string;
  requestDttm?: string;
  reviewerDttm?: string;
  requester?: { userNm?: string };
  pmsInfo?: { issuId?: string };
  pluginsInfo?: Record<string, { use?: boolean; data?: unknown } | boolean | null | undefined>;
}

interface PipelineItem {
  ref?: string;
  status?: string;
  id?: string | number;
  builds?: { result?: string; inProgress?: boolean }[];
}

function toMrState(mrStatus?: string): MergeRequestState {
  switch (mrStatus) {
    case MR_STATUS.OPEN: return 'open';
    case MR_STATUS.CLOSED: return 'closed';
    case MR_STATUS.MERGED: return 'merged';
    default: return 'open';
  }
}

function toApprovalStatus(approveStatus?: string): ApprovalStatus {
  switch (approveStatus) {
    case MR_APPROVE_STATUS.REJECTED: return 'changes_requested';
    case MR_APPROVE_STATUS.APPROVED: return 'approved';
    case MR_APPROVE_STATUS.MERGED: return 'approved';
    case MR_APPROVE_STATUS.REQUEST: return 'pending';
    default: return 'pending';
  }
}

function toPipelineStatus(pipeline: PipelineItem): PipelineStatus {
  const statusMap: Record<string, PipelineStatus> = {
    success: 'passed',
    failed: 'failed',
    running: 'running',
    canceled: 'canceled',
    pending: 'pending',
    manual: 'manual',
  };
  if (pipeline.status && pipeline.status in statusMap) {
    return statusMap[pipeline.status];
  }
  const build = pipeline.builds?.[0];
  if (!build) return 'no_pipeline';
  if (build.inProgress) return 'running';
  switch (build.result) {
    case 'SUCCESS': return 'passed';
    case 'FAILURE': return 'failed';
    case 'ABORTED': return 'canceled';
    default: return 'no_pipeline';
  }
}

const REPO_MR_PAGE_SIZE = 5;

type RepoMRTableRow = MRTableRow & {
  updatedAtTimestamp: number;
  pipelineSha?: string;
};

type TabKey = MergeRequestState | 'all';

const parseTabKey = (value?: string | null): TabKey => {
  if (value === 'merged' || value === 'closed' || value === 'all') {
    return value;
  }
  return 'open';
};

const parsePositivePage = (value?: string | null) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }
  return Math.floor(parsed);
};

const parseApprovalStatusFilters = (values: string[]): ApprovalStatus[] => {
  const validStatuses = new Set<ApprovalStatus>([
    'approved',
    'pending',
    'changes_requested',
    'blocked',
    'mergeable',
    'unknown',
  ]);

  return values.filter((value): value is ApprovalStatus => validStatuses.has(value as ApprovalStatus));
};

const toTimestamp = (value?: string | null) => {
  if (!value) {
    return 0;
  }

  const directParsed = Date.parse(value);
  if (Number.isFinite(directParsed)) {
    return directParsed;
  }

  const normalized = value.includes(' ') ? value.replace(' ', 'T') : value;
  const normalizedParsed = Date.parse(normalized);
  return Number.isFinite(normalizedParsed) ? normalizedParsed : 0;
};

const normalizeMrIdValue = (value: string) =>
  value.trim().replace(/^!/, '');

const resolvePipelineQuerySha = (item: MrHistItem) => {
  const raw = item as Record<string, unknown>;
  const shaCandidateKeys = ['sha', 'headSha', 'commitSha', 'sourceBranchSha'] as const;

  for (const key of shaCandidateKeys) {
    const value = raw[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
};

const getSearchMatchRank = (row: RepoMRTableRow, keyword: string) => {
  const normalizedKeyword = normalizeMrIdValue(keyword);
  const candidateKeywords = [
    keyword,
    normalizedKeyword !== keyword && normalizedKeyword ? normalizedKeyword : '',
  ].filter(Boolean);
  const searchTargets = [
    row.title,
    row.mrIid,
    `!${row.mrIid}`,
  ].filter(Boolean);

  if (searchTargets.some((target) => candidateKeywords.includes(target))) {
    return 0;
  }

  if (searchTargets.some((target) => candidateKeywords.some((candidateKeyword) => target.startsWith(candidateKeyword)))) {
    return 1;
  }

  if (searchTargets.some((target) => candidateKeywords.some((candidateKeyword) => target.includes(candidateKeyword)))) {
    return 2;
  }

  return 3;
};

function toTableRow(
  item: MrHistItem,
  tCommon: (key: string, params?: Record<string, number>) => string,
  authorAvatarUrl?: string,
): RepoMRTableRow {
  const seq = item.mrInfoSeq ?? 0;
  const updatedAtSource = item.reviewerDttm ?? item.requestDttm ?? '';
  return {
    key: String(seq),
    id: seq,
    mrIid: item.mergeRequestIid ?? '',
    title: item.mrTitle ?? '',
    issueKey: item.pmsInfo?.issuId ?? undefined,
    sourceBranch: item.sourceBranchNm ?? undefined,
    pipelineSha: resolvePipelineQuerySha(item),
    createdAt: getRelativeTime(item.requestDttm ?? '', tCommon),
    updatedAt: getRelativeTime(updatedAtSource, tCommon),
    updatedAtTimestamp: toTimestamp(updatedAtSource),
    projectName: item.prjNm ?? '',
    author: item.requester?.userNm ?? '',
    authorAvatarUrl,
    reviewers: [],
    mrState: toMrState(item.mrStatus),
    approvalStatus: toApprovalStatus(item.approveStatus),
    isJikirinoEnabled: isRinoSecEnabled(item.pluginsInfo),
  };
}

export default function MergeRequestsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { organizationCode, basePath, projectId } = useRepoParams();
  const tMR = useTranslations('mergeRequests');
  const tCommon = useTranslations('common');

  const activeTab = parseTabKey(searchParams.get('tab'));
  const committedSearchKeyword = (searchParams.get('q') ?? '').trim();
  const updatedAtSortState = parseTableMRUpdatedAtSortState(searchParams.get('sort'));
  const currentPage = parsePositivePage(searchParams.get('page'));
  const tableFilters = useMemo(() => ({
    author: searchParams.getAll('author').map((value) => value.trim()).filter(Boolean),
    approvalStatus: parseApprovalStatusFilters(searchParams.getAll('approvalStatus')),
  }), [searchParams]);
  const [draftSearchKeyword, setDraftSearchKeyword] = useState(committedSearchKeyword);
  const [isSearchPending, startSearchTransition] = useTransition();
  const targetBranchFilter = searchParams.get('targetBranch') ?? undefined;
  const branchFilterParam = targetBranchFilter === 'test' || targetBranchFilter === 'release'
    ? targetBranchFilter
    : '';
  const listPath = `${basePath}/merge-requests`;

  useEffect(() => {
    setDraftSearchKeyword(committedSearchKeyword);
  }, [committedSearchKeyword]);

  const replaceListQuery = useCallback((updater: (nextQuery: URLSearchParams) => void) => {
    const nextQuery = new URLSearchParams(searchParams.toString());
    nextQuery.delete('projectId');
    nextQuery.delete('prjId');
    updater(nextQuery);
    const queryString = nextQuery.toString();
    router.replace(`${listPath}${queryString ? `?${queryString}` : ''}`, { scroll: false });
  }, [listPath, router, searchParams]);

  const pushListQuery = useCallback((updater: (nextQuery: URLSearchParams) => void) => {
    const nextQuery = new URLSearchParams(searchParams.toString());
    nextQuery.delete('projectId');
    nextQuery.delete('prjId');
    updater(nextQuery);
    const queryString = nextQuery.toString();
    router.push(`${listPath}${queryString ? `?${queryString}` : ''}`, { scroll: false });
  }, [listPath, router, searchParams]);

  // ── Stage 1: 해당 저장소의 MR 목록 조회 ──
  const { data: response, isLoading } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'repoMrHist', projectId, targetBranchFilter ?? 'all'),
    queryFn: () =>
      getGitProjectsProjectIdMergeRequestsHist(getApiClient(), {
        pathParams: { projectId },
        query: { page: '1', perPage: '9999', branchName: branchFilterParam },
      }),
    enabled: projectId > 0,
    staleTime: 0,
  });

  const histItems: MrHistItem[] = useMemo(
    () => (response?.result?.mrHistList ?? []) as MrHistItem[],
    [response],
  );

  const permanentlyFilteredHistItems = useMemo(() => {
    if (targetBranchFilter !== 'test' && targetBranchFilter !== 'release') {
      return histItems;
    }

    return histItems.filter((item) => (
      (item.targetBranchNm ?? '').trim().toLowerCase() === targetBranchFilter
    ));
  }, [histItems, targetBranchFilter]);

  const mrAuthorNames = useMemo(
    () => Array.from(new Set(
      permanentlyFilteredHistItems.map((item) => item.requester?.userNm?.trim()).filter(Boolean) as string[],
    )),
    [permanentlyFilteredHistItems],
  );

  const { data: avatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>() } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'mr-authors-avatar', mrAuthorNames),
    enabled: mrAuthorNames.length > 0,
    staleTime: 0,
    queryFn: () => resolveProfilesByUserNames(mrAuthorNames, getApiClient()),
  });

  const baseRows: RepoMRTableRow[] = useMemo(
    () => permanentlyFilteredHistItems.map((item) => toTableRow(
      item,
      tCommon,
      getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByAuthorName, item.requester?.userNm),
    )),
    [avatarUrlByAuthorName, permanentlyFilteredHistItems, tCommon],
  );

  // ── Stage 2: 보조 데이터 조회 (승인 현황, 코멘트 수) ──
  const mrListReady = !isLoading && permanentlyFilteredHistItems.length > 0;

  // 승인 현황: MR 건별 호출
  const approverQueries = useQueries({
    queries: permanentlyFilteredHistItems.map((item) => {
      const seq = item.mrInfoSeq ?? 0;
      return {
        queryKey: buildOrganizationQueryKey(organizationCode, 'mrApprover', seq),
        queryFn: () =>
          getGitMergeRequestsRequestIdApprover(getApiClient(), {
            pathParams: { requestId: seq },
          }),
        staleTime: 0,
        enabled: mrListReady && seq > 0,
      };
    }),
  });

  // 코멘트 수: MR 건별 호출
  const reviewCntQueries = useQueries({
    queries: permanentlyFilteredHistItems.map((item) => {
      const seq = item.mrInfoSeq ?? 0;
      return {
        queryKey: buildOrganizationQueryKey(organizationCode, 'mrReviewCnt', seq),
        queryFn: () =>
          getGitProjectsMergeReviewsCnt(getApiClient(), {
            pathParams: {},
            query: { mrInfoSeq: String(seq), parentId: '' },
          }),
        staleTime: 0,
        enabled: mrListReady && seq > 0,
      };
    }),
  });

  // ── Stage 3: 기본 데이터 + 보조 데이터 병합 ──
  const mrList: RepoMRTableRow[] = useMemo(() => {
    return baseRows.map((row, i) => {
      // 승인 현황
      const approverData = approverQueries[i]?.data;
      const approverInfo = getApproverInfo(
        approverData as Parameters<typeof getApproverInfo>[0],
      );
      const approvalProgress = approverInfo
        ? `${getApprovedApproverCount(approverInfo)}/${getRequestedApproverCount(approverInfo)}`
        : undefined;
      const reviewers = approverInfo?.mrApproveUsers?.map((user) => user.userNm?.trim() || user.userId?.trim() || '')
        .filter(Boolean) ?? row.reviewers;

      // 코멘트 수
      const reviewCntData = reviewCntQueries[i]?.data;
      const commentCount = (
        reviewCntData as { result?: { mrReviewCnt?: number } }
      )?.result?.mrReviewCnt;

      return {
        ...row,
        reviewers,
        approvalProgress,
        commentCount: commentCount ?? 0,
      };
    });
  }, [approverQueries, baseRows, reviewCntQueries]);

  const handleSearch = useCallback((value: string) => {
    const normalizedValue = value.trim();
    startSearchTransition(() => {
      replaceListQuery((nextQuery) => {
        if (normalizedValue) {
          nextQuery.set('q', normalizedValue);
        } else {
          nextQuery.delete('q');
        }
        nextQuery.delete('page');
      });
    });
  }, [replaceListQuery]);

  const handleToggleUpdatedAtSort = useCallback(() => {
    replaceListQuery((nextQuery) => {
      const nextSortState = toggleTableMRUpdatedAtSortState(updatedAtSortState);
      const serializedSort = serializeTableMRUpdatedAtSortState(nextSortState);
      if (serializedSort) {
        nextQuery.set('sort', serializedSort);
      } else {
        nextQuery.delete('sort');
      }
      nextQuery.delete('page');
    });
  }, [replaceListQuery, updatedAtSortState]);

  const handleChangeTableFilters = useCallback((nextFilters: {
    author: string[];
    approvalStatus: ApprovalStatus[];
  }) => {
    replaceListQuery((nextQuery) => {
      nextQuery.delete('page');
      nextQuery.delete('author');
      nextQuery.delete('approvalStatus');
      nextFilters.author.forEach((author) => {
        nextQuery.append('author', author);
      });
      nextFilters.approvalStatus.forEach((approvalStatus) => {
        nextQuery.append('approvalStatus', approvalStatus);
      });
    });
  }, [replaceListQuery]);

  const sortedRows = useMemo(() => {
    return [...mrList].sort((left, right) => {
      const diff = updatedAtSortState.order === 'desc'
        ? right.updatedAtTimestamp - left.updatedAtTimestamp
        : left.updatedAtTimestamp - right.updatedAtTimestamp;
      if (diff !== 0) {
        return diff;
      }
      return right.id - left.id;
    });
  }, [mrList, updatedAtSortState.order]);

  const searchedRows = useMemo(() => {
    if (!committedSearchKeyword) {
      return sortedRows;
    }

    return sortedRows
      .map((row) => ({
        row,
        rank: getSearchMatchRank(row, committedSearchKeyword),
      }))
      .filter((entry) => entry.rank < 3)
      .sort((left, right) => {
        if (left.rank !== right.rank) {
          return left.rank - right.rank;
        }

        const diff = updatedAtSortState.order === 'desc'
          ? right.row.updatedAtTimestamp - left.row.updatedAtTimestamp
          : left.row.updatedAtTimestamp - right.row.updatedAtTimestamp;
        if (diff !== 0) {
          return diff;
        }
        return right.row.id - left.row.id;
      })
      .map((entry) => entry.row);
  }, [committedSearchKeyword, sortedRows, updatedAtSortState.order]);

  const externallyFilteredRows = useMemo(() => {
    return searchedRows.filter((mr) => {
      const matchesAuthor =
        tableFilters.author.length === 0 || tableFilters.author.includes(mr.author);
      const matchesApprovalStatus =
        tableFilters.approvalStatus.length === 0 || tableFilters.approvalStatus.includes(mr.approvalStatus);

      return matchesAuthor && matchesApprovalStatus;
    });
  }, [searchedRows, tableFilters]);

  const statusCounts = useMemo(() => {
    const counts = { open: 0, merged: 0, closed: 0, draft: 0, all: externallyFilteredRows.length };
    externallyFilteredRows.forEach((mr) => {
      counts[mr.mrState as keyof typeof counts]++;
    });
    return counts;
  }, [externallyFilteredRows]);

  const filteredRows = useMemo(() => {
    if (activeTab === 'all') {
      return externallyFilteredRows;
    }
    return externallyFilteredRows.filter((mr) => mr.mrState === activeTab);
  }, [activeTab, externallyFilteredRows]);

  const totalPages = filteredRows.length > 0
    ? Math.ceil(filteredRows.length / REPO_MR_PAGE_SIZE)
    : 1;
  const currentPageSafe = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (isLoading || currentPage === currentPageSafe) {
      return;
    }
    replaceListQuery((nextQuery) => {
      if (currentPageSafe <= 1) {
        nextQuery.delete('page');
      } else {
        nextQuery.set('page', String(currentPageSafe));
      }
    });
  }, [currentPage, currentPageSafe, isLoading, replaceListQuery]);

  const paginatedRows = useMemo(
    () => filteredRows.slice(
      (currentPageSafe - 1) * REPO_MR_PAGE_SIZE,
      currentPageSafe * REPO_MR_PAGE_SIZE,
    ),
    [currentPageSafe, filteredRows],
  );

  const pipelineQueries = useQueries({
    queries: paginatedRows.map((row) => ({
      queryKey: buildOrganizationQueryKey(organizationCode, 'buildPipeline', projectId, row.id, row.pipelineSha ?? ''),
      queryFn: () =>
        getBuildPipelineProjectId(getApiClient(), {
          pathParams: { projectId },
          // Treat the MR commit SHA as the only stable pipeline identity.
          query: { sha: row.pipelineSha },
        }),
      staleTime: 0,
      enabled: projectId > 0 && Boolean(row.pipelineSha),
    })),
  });

  const isPipelineLoading = pipelineQueries.some((query) => query.isLoading);

  const paginatedRowsWithPipeline = useMemo(() => (
    paginatedRows.map((row, index) => {
      const response = pipelineQueries[index]?.data as { result?: { pipeline?: PipelineItem[] } } | undefined;
      const matchedPipelines = [...(response?.result?.pipeline ?? [])]
        .sort((left, right) => Number(right.id ?? 0) - Number(left.id ?? 0));
      const pipelineStatus = matchedPipelines.length > 0
        ? toPipelineStatus(matchedPipelines[0])
        : 'no_pipeline';

      return {
        ...row,
        pipelineStatus,
        pipelineIid: matchedPipelines[0]?.id?.toString(),
      };
    })
  ), [paginatedRows, pipelineQueries]);

  const tabs = useMemo<{ key: TabKey; label: string; count: number }[]>(() => ([
    { key: 'open', label: tMR('open'), count: statusCounts.open },
    { key: 'merged', label: tMR('merged'), count: statusCounts.merged },
    { key: 'closed', label: tMR('closed'), count: statusCounts.closed },
    { key: 'all', label: tMR('all'), count: statusCounts.all },
  ]), [statusCounts.all, statusCounts.closed, statusCounts.merged, statusCounts.open, tMR]);

  const sharedQueryString = useMemo(() => {
    const nextQuery = new URLSearchParams(searchParams.toString());
    nextQuery.delete('projectId');
    nextQuery.delete('prjId');
    return nextQuery.toString();
  }, [searchParams]);

  const newMrPath = useMemo(() => (
    `${listPath}/new${sharedQueryString ? `?${sharedQueryString}` : ''}`
  ), [listPath, sharedQueryString]);

  const buildMrDetailPath = useCallback(
    (mrId: string | number) => (
      `${listPath}/${mrId}${sharedQueryString ? `?${sharedQueryString}` : ''}`
    ),
    [listPath, sharedQueryString],
  );

  const tableActions = useMemo(
    () => createTableMRActions({
      onSelectRow: (id) => {
        router.push(buildMrDetailPath(id));
      },
      onSelectPipeline: ({ pipelineIid, sourceBranch }) => {
        if (!pipelineIid) return;
        const query = sourceBranch ? `?branch=${encodeURIComponent(sourceBranch)}` : '';
        router.push(`${basePath}/pipelines/${encodeURIComponent(pipelineIid)}${query}`);
      },
      onSelectJikirino: (row) => {
        const nextQuery = new URLSearchParams();
        nextQuery.set('scanType', 'sast');
        if (row.sourceBranch) {
          nextQuery.set('branch', row.sourceBranch);
        }
        router.push(`${basePath}/securities?${nextQuery.toString()}`);
      },
    }),
    [basePath, buildMrDetailPath, router],
  );

  const tabItems = useMemo(
    () => tabs.map((tab) => ({
      key: tab.key,
      label: (
        <Flex align="center" className={styles.tabLabel}>
          <span>{tab.label}</span>
          <TabCountBadge
            count={tab.count}
            active={activeTab === tab.key}
            backgroundColor='var(--ant-color-fill)'
            textColor='var(--ant-color-text-secondary)'
          />
        </Flex>
      ),
    })),
    [activeTab, tabs],
  );

  return (
    <div className={styles.mrContainer}>
      <Flex align="center" justify="space-between" className={styles.headerRow}>
        <Tabs
          activeKey={activeTab}
          items={tabItems}
          className={styles.tabs}
          onChange={(nextTab) => {
            pushListQuery((nextQuery) => {
              if (nextTab === 'open') {
                nextQuery.delete('tab');
              } else {
                nextQuery.set('tab', nextTab);
              }
              nextQuery.delete('page');
            });
          }}
        />

        <Flex align="center" className={styles.headerRight}>
          <Input.Search
            placeholder={tMR('searchPlaceholder')}
            allowClear
            className={styles.searchInput}
            enterButton={(
              <Button
                type="default"
                aria-label={tMR('searchPlaceholder')}
                icon={<SearchOutlined />}
              />
            )}
            value={draftSearchKeyword}
            onChange={(event) => setDraftSearchKeyword(event.target.value)}
            onSearch={handleSearch}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className={styles.createButton}
            onClick={() => router.push(newMrPath)}
          >
            {tMR('createMR')}
          </Button>
        </Flex>
      </Flex>

      <Spin spinning={isLoading || isSearchPending || isPipelineLoading}>
        <TableMR
          data={paginatedRowsWithPipeline}
          actions={tableActions}
          hiddenColumns={['projectName']}
          titleHighlightKeyword={committedSearchKeyword}
          updatedAtSortOrder={updatedAtSortState.order}
          updatedAtSortActive={updatedAtSortState.active}
          onToggleUpdatedAtSort={handleToggleUpdatedAtSort}
          filters={tableFilters}
          onFiltersChange={handleChangeTableFilters}
        />
        {filteredRows.length > 0 ? (
          <div className={styles.paginationWrap}>
            <SolPagination
              current={currentPageSafe}
              pageSize={REPO_MR_PAGE_SIZE}
              total={filteredRows.length}
              onChange={(page) => {
                replaceListQuery((nextQuery) => {
                  if (page <= 1) {
                    nextQuery.delete('page');
                  } else {
                    nextQuery.set('page', String(page));
                  }
                });
              }}
            />
          </div>
        ) : null}
      </Spin>
    </div>
  );
}
