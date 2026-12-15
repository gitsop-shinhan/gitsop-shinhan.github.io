'use client';

import { useEffect, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import CommitDetailScreen from '@/components/commits/commit-detail-screen';
import { createCommitDetailScreenActions } from '@/components/commits/commit-detail-screen/actions';
import type { CommitDetailScreenData } from '@/components/commits/commit-detail-screen/types';
import type { PipelineDisplayStatus } from '@/components/pipelines/common/pipeline-status';
import type { MRDiffPreview } from '@/components/merge-requests/mr-detail-screen/tabs/types';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  type RawRecord,
  toIsoDateText,
  toPositiveNumber,
  toText,
} from '@/lib/normalizers/primitive';
import {
  buildDynamicPipelineDetailPath,
  resolvePipelineDetailRecord,
} from '@/lib/normalizers/pipeline';
import {
  encodeJenkinsPipelineRouteId,
  parseJenkinsPipelineRouteId,
} from '@/lib/normalizers/pipeline-route';
import { isJenkinsCicdToolName } from '@/lib/utils/cicd-tool';
import { resolveJenkinsPipelineIdentityName } from '@/lib/utils/jenkins-pipeline';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import {
  getApiClient,
  getBuildPipelinePipelineNameProjectIdBuildId,
  getBuildPipelineProjectId,
  getGitProjectsProjectIdMergeRequestsHist,
  getGitProjectsProjectIdMergeRequestsRequestIdCommits,
  getGitProjectsProjectIdRepositoryCommits,
  getGitProjectsProjectIdRepositoryCommitsCommitId,
  getGitProjectsProjectIdRepositoryCommitsCommitIdDiff,
  getGitProjectsProjectIdRepositoryTags,
} from '@/services/apis';
import { resolvePreferredRepositoryBranch } from '@/lib/utils/repository-branch';

type RepositoryCommitListItem = {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
};

type RepositoryCommitDetail = {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
  author_name?: string;
  author_email?: string;
  authored_date?: string;
  committed_date?: string;
  parent_ids?: string[];
};

type RepositoryDiff = {
  old_path?: string;
  new_path?: string;
  new_file?: boolean;
  deleted_file?: boolean;
  diff?: string;
};

type RepositoryDiffHeaderMap = {
  'x-page'?: string;
  'x-per-page'?: string;
  'x-next-page'?: string;
};

type RepositoryTag = {
  name?: string;
  commit?: {
    id?: string;
    short_id?: string;
  };
};

type MergeRequestHistItem = {
  mrInfoSeq?: number;
  mergeRequestIid?: string;
  sourceBranchNm?: string;
};

type MergeRequestCommit = {
  id?: string;
  short_id?: string;
};

type BuildPipelineInfo = {
  pipelineNm?: string;
  cicdToolNm?: string;
};

type BuildPipelineBuild = {
  actions?: Array<{
    parameters?: Array<{
      name?: string;
      value?: string;
    }>;
  }>;
  displayName?: string;
  timestamp?: string;
  startTime?: string;
  startedAt?: string;
  finishedAt?: string;
  endTime?: string;
  result?: string;
  inProgress?: boolean;
  duration?: number | string;
  durationSec?: number | string;
  duration_time?: number | string;
  durationTime?: number | string;
  id?: string | number;
};

type BuildPipelineItem = {
  id?: number | string;
  sha?: string;
  ref?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  started_at?: string;
  finished_at?: string;
  duration?: number | string;
  durationSec?: number | string;
  duration_time?: number | string;
  durationTime?: number | string;
  pipelineNm?: string;
  jobName?: string;
  projectNm?: string;
  builds?: BuildPipelineBuild[];
};

type BuildPipelineDetailResponse = {
  result?: {
    detail?: RawRecord;
  };
};

type PipelineCandidate = {
  iid: string;
  commitSha: string;
  refName?: string;
  status: PipelineDisplayStatus;
  startedAt?: string;
  createdAt?: string;
};

const DEFAULT_DIFF_PAGE_SIZE = 100;

const isHexCommitRef = (value: string) => /^[0-9a-f]{8,40}$/i.test(value);
const toLower = (value?: string) => (value || '').toLowerCase();
const isCommitMatch = (targetCommitId: string, candidate?: string) => {
  if (!candidate) return false;
  const a = toLower(targetCommitId);
  const b = toLower(candidate);
  return a === b || a.startsWith(b) || b.startsWith(a);
};

const parsePositiveInt = (value?: string) => {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return parsed;
};

const resolveNextDiffPage = (
  response: Awaited<ReturnType<typeof getGitProjectsProjectIdRepositoryCommitsCommitIdDiff>>,
  allPagesCount: number,
) => {
  const headerMap = (response?.result?.headerMap ?? {}) as RepositoryDiffHeaderMap;
  const explicitNextPage = parsePositiveInt(headerMap['x-next-page']);
  if (explicitNextPage) {
    return explicitNextPage;
  }

  const currentPage = parsePositiveInt(headerMap['x-page']) ?? allPagesCount;
  const resolvedPageSize = parsePositiveInt(headerMap['x-per-page']) ?? DEFAULT_DIFF_PAGE_SIZE;
  const diffs = (response?.result?.diffList ?? []) as RepositoryDiff[];

  if (diffs.length < resolvedPageSize) {
    return undefined;
  }

  return currentPage + 1;
};

const toPipelineDisplayStatus = (rawStatus?: string, inProgress?: boolean): PipelineDisplayStatus => {
  if (typeof inProgress === 'boolean' && inProgress) {
    return 'running';
  }

  const normalized = rawStatus?.trim().toLowerCase();
  if (
    normalized === 'success'
    || normalized === 'passed'
    || normalized === 'succeeded'
    || normalized === 'ok'
  ) return 'success';
  if (
    normalized === 'failed'
    || normalized === 'failure'
    || normalized === 'error'
  ) return 'failed';
  if (
    normalized === 'running'
    || normalized === 'in_progress'
    || normalized === 'inprogress'
    || normalized === 'progress'
  ) return 'running';
  if (
    normalized === 'canceled'
    || normalized === 'cancelled'
    || normalized === 'aborted'
  ) return 'canceled';
  if (
    normalized === 'created'
    || normalized === 'waiting'
    || normalized === 'queued'
  ) return 'pending';
  if (normalized === 'manual') return 'manual';
  if (normalized === 'skipped') return 'skipped';
  if (normalized === 'no_pipeline') return 'no_pipeline';
  return 'pending';
};

const toJenkinsBuildParameterValue = (
  build: BuildPipelineBuild,
  candidateKeys: string[],
) => {
  const normalizedCandidateKeys = candidateKeys.map((key) => key.trim().toLowerCase());
  const actions = Array.isArray(build.actions) ? build.actions : [];

  for (const action of actions) {
    const parameters = Array.isArray(action.parameters) ? action.parameters : [];
    for (const parameter of parameters) {
      const name = toText(parameter.name)?.toLowerCase();
      if (!name || !normalizedCandidateKeys.includes(name)) {
        continue;
      }

      const value = toText(parameter.value);
      if (value) {
        return value;
      }
    }
  }

  return undefined;
};

const resolveJenkinsBuildRefName = (
  pipeline: BuildPipelineItem,
  build: BuildPipelineBuild,
) => {
  return (
    toJenkinsBuildParameterValue(build, [
      'targetBranch',
      'branch',
      'ref',
      'sourceBranch',
      'source_branch',
      'gitBranch',
      'git_branch',
    ])
    ?? toText(pipeline.ref)
    ?? '-'
  );
};

const resolveJenkinsBuildCommitSha = (
  pipeline: BuildPipelineItem,
  build: BuildPipelineBuild,
) => {
  return (
    toJenkinsBuildParameterValue(build, [
      'sha',
      'commit',
      'commitSha',
      'commit_sha',
      'revision',
      'rev',
    ])
    ?? toText(pipeline.sha)
    ?? '-'
  );
};

const mapPipelineCandidates = (
  pipelines: BuildPipelineItem[],
  fallbackPipelineName?: string,
  cicdToolName?: string,
): PipelineCandidate[] => {
  if (isJenkinsCicdToolName(cicdToolName)) {
    const pipelineCount = pipelines.length;
    const items: PipelineCandidate[] = [];

    pipelines.forEach((pipeline, pipelineIndex) => {
      const routePipelineName = resolveJenkinsPipelineIdentityName(pipeline, {
        fallbackPipelineName,
        pipelineIndex,
        pipelineCount,
      });
      const builds = Array.isArray(pipeline.builds) && pipeline.builds.length > 0
        ? pipeline.builds
        : [{
          id: pipeline.id,
          timestamp: pipeline.started_at ?? pipeline.created_at,
          result: pipeline.status,
          inProgress: pipeline.status === 'running',
        } satisfies BuildPipelineBuild];

      builds.forEach((build, buildIndex) => {
        const buildId = toText(build.id) ?? String(build.id ?? `${pipelineIndex + 1}-${buildIndex + 1}`);
        items.push({
          iid: encodeJenkinsPipelineRouteId(routePipelineName, buildId),
          commitSha: resolveJenkinsBuildCommitSha(pipeline, build),
          refName: resolveJenkinsBuildRefName(pipeline, build),
          status: toPipelineDisplayStatus(build.result ?? pipeline.status, build.inProgress),
          startedAt: toIsoDateText(
            build.timestamp
            ?? build.startTime
            ?? build.startedAt
            ?? pipeline.started_at
            ?? pipeline.created_at,
          ),
          createdAt: toIsoDateText(
            build.timestamp
            ?? build.startTime
            ?? build.startedAt
            ?? pipeline.created_at
            ?? pipeline.updated_at,
          ),
        });
      });
    });

    return items;
  }

  return pipelines.map((pipeline, index) => ({
    iid: String(pipeline.id ?? `pipeline-${index + 1}`),
    commitSha: toText(pipeline.sha) ?? '-',
    refName: toText(pipeline.ref) ?? '-',
    status: toPipelineDisplayStatus(pipeline.status),
    startedAt: toIsoDateText(pipeline.started_at),
    createdAt: toIsoDateText(pipeline.created_at ?? pipeline.started_at ?? pipeline.updated_at),
  }));
};

const sortPipelineCandidates = (candidates: PipelineCandidate[]) => {
  return [...candidates].sort((left, right) => {
    const leftStartedAt = left.startedAt ? new Date(left.startedAt).getTime() : Number.NEGATIVE_INFINITY;
    const rightStartedAt = right.startedAt ? new Date(right.startedAt).getTime() : Number.NEGATIVE_INFINITY;
    const normalizedLeftStartedAt = Number.isFinite(leftStartedAt) ? leftStartedAt : Number.NEGATIVE_INFINITY;
    const normalizedRightStartedAt = Number.isFinite(rightStartedAt) ? rightStartedAt : Number.NEGATIVE_INFINITY;
    if (normalizedLeftStartedAt !== normalizedRightStartedAt) {
      return normalizedRightStartedAt - normalizedLeftStartedAt;
    }

    const leftCreatedAt = left.createdAt ? new Date(left.createdAt).getTime() : Number.NEGATIVE_INFINITY;
    const rightCreatedAt = right.createdAt ? new Date(right.createdAt).getTime() : Number.NEGATIVE_INFINITY;
    const normalizedLeftCreatedAt = Number.isFinite(leftCreatedAt) ? leftCreatedAt : Number.NEGATIVE_INFINITY;
    const normalizedRightCreatedAt = Number.isFinite(rightCreatedAt) ? rightCreatedAt : Number.NEGATIVE_INFINITY;
    return normalizedRightCreatedAt - normalizedLeftCreatedAt;
  });
};

const fetchPipelineDetailRecord = async (
  projectId: number,
  pipelineIid: string,
  cicdToolName?: string,
): Promise<RawRecord | undefined> => {
  const client = getApiClient();

  if (isJenkinsCicdToolName(cicdToolName)) {
    const locator = parseJenkinsPipelineRouteId(pipelineIid);
    const buildId = toPositiveNumber(locator?.buildId);
    if (!locator?.pipelineName || !buildId) {
      return undefined;
    }

    const response = await getBuildPipelinePipelineNameProjectIdBuildId(client, {
      pathParams: {
        pipelineName: locator.pipelineName,
        projectId,
        buildId,
      },
    });
    return resolvePipelineDetailRecord(response);
  }

  const response = await client.request<BuildPipelineDetailResponse>({
    method: 'GET',
    url: buildDynamicPipelineDetailPath(projectId, pipelineIid),
  });
  return resolvePipelineDetailRecord(response.data);
};

const parseUnifiedDiff = (patch: string) => {
  const oldLines: string[] = [];
  const newLines: string[] = [];

  patch.split('\n').forEach((line) => {
    if (line.startsWith('diff --git') || line.startsWith('index ') || line.startsWith('@@')) {
      return;
    }
    if (line.startsWith('---') || line.startsWith('+++') || line.startsWith('\\')) {
      return;
    }

    if (line.startsWith('+')) {
      newLines.push(line.slice(1));
      return;
    }
    if (line.startsWith('-')) {
      oldLines.push(line.slice(1));
      return;
    }
    if (line.startsWith(' ')) {
      const content = line.slice(1);
      oldLines.push(content);
      newLines.push(content);
    }
  });

  return {
    oldCode: oldLines.join('\n'),
    newCode: newLines.join('\n'),
  };
};

const mapDiffsToPreviews = (
  commitId: string,
  diffList: RepositoryDiff[],
  pageNumber: number,
): MRDiffPreview[] => {
  return diffList.map((diff, index) => {
    const parsed = parseUnifiedDiff(diff.diff || '');
    const oldCode = diff.new_file ? '' : parsed.oldCode;
    const newCode = diff.deleted_file ? '' : parsed.newCode;

    return {
      id: `${commitId}-${pageNumber}-${index}`,
      filename: diff.new_path || diff.old_path || `changed-file-${index + 1}`,
      oldCode,
      newCode,
    };
  });
};

export default function CommitDetailPage() {
  const t = useTranslations('repository.commitPage.detail');
  const params = useParams<{ ref: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { projectId, basePath, isProjectIdResolving } = useRepoParams();

  const rawRef = params.ref;
  const refValue = decodeURIComponent(rawRef || '');
  const isValidCommitRef = isHexCommitRef(refValue);
  const searchBranch = searchParams.get('branch');

  const selectedBranch = resolvePreferredRepositoryBranch({
    searchBranch,
  });

  const {
    data: detailData,
    status: detailQueryStatus,
  } = useQuery({
    queryKey: ['repository-commit-detail', projectId, refValue, selectedBranch],
    enabled: projectId > 0 && isValidCommitRef,
    queryFn: async (): Promise<CommitDetailScreenData> => {
      let resolvedCommitId = refValue;
      let title = t('fallbackTitle', { shortId: refValue.slice(0, 8) });
      let authorName = '-';
      let committedAt = new Date().toISOString();
      let parentCommitId: string | undefined;

      const [commitDetailResponse, tagsResponse, mrHistResponse] = await Promise.all([
        getGitProjectsProjectIdRepositoryCommitsCommitId(getApiClient(), {
          pathParams: {
            projectId,
            commitId: refValue,
          },
        }).catch(async () => {
          const commitListResponse = await getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
            pathParams: { projectId },
            query: {
              branchName: selectedBranch,
              perPage: '100',
            },
          });
          const commits = (commitListResponse?.result?.commits ?? []) as RepositoryCommitListItem[];
          const matchedCommit = commits.find((commit) => {
            const commitId = commit.id || '';
            const shortId = commit.short_id || '';
            return commitId === refValue || shortId === refValue || commitId.startsWith(refValue);
          });

          return {
            result: {
              commits: matchedCommit ?? {
                id: refValue,
                short_id: refValue.slice(0, 8),
                title: t('fallbackTitle', { shortId: refValue.slice(0, 8) }),
              },
            },
          };
        }),
        getGitProjectsProjectIdRepositoryTags(getApiClient(), {
          pathParams: { projectId },
        }).catch(() => null),
        getGitProjectsProjectIdMergeRequestsHist(getApiClient(), {
          pathParams: { projectId },
          query: {
            page: '1',
            perPage: '50',
          },
        }).catch(() => null),
      ]);

      const commit = (commitDetailResponse?.result?.commits ?? {}) as RepositoryCommitDetail;

      if (commit.id) {
        resolvedCommitId = commit.id;
        title = commit.title || commit.message || title;
        authorName = commit.author_name || authorName;
        committedAt = commit.committed_date || commit.authored_date || committedAt;
        parentCommitId = commit.parent_ids?.[0];
      }

      const tags = (tagsResponse?.result?.tags ?? []) as RepositoryTag[];
      const relatedTags = tags
        .filter((tag) => isCommitMatch(resolvedCommitId, tag.commit?.id || tag.commit?.short_id))
        .flatMap((tag) => {
          const name = toText(tag.name)?.trim();
          if (!name) {
            return [];
          }

          return [{
            name,
            targetSha: toText(tag.commit?.id)?.trim() || resolvedCommitId,
          }];
        });

      const mrHistList = (mrHistResponse?.result?.mrHistList ?? []) as MergeRequestHistItem[];
      const mrCandidates = mrHistList
        .filter((mr) => {
          if (!mr.mrInfoSeq) return false;
          if (selectedBranch) {
            return mr.sourceBranchNm === selectedBranch;
          }
          return true;
        })
        .slice(0, 10);

      const relatedMergeRequests: CommitDetailScreenData['relatedMergeRequests'] = [];
      await Promise.all(
        mrCandidates.map(async (mr) => {
          if (!mr.mrInfoSeq) return;
          try {
            const commitsResponse = await getGitProjectsProjectIdMergeRequestsRequestIdCommits(getApiClient(), {
              pathParams: {
                projectId,
                requestId: mr.mrInfoSeq,
              },
            });
            const mrCommits = (commitsResponse?.result?.commits ?? []) as MergeRequestCommit[];
            const containsCommit = mrCommits.some((commit) => isCommitMatch(resolvedCommitId, commit.id || commit.short_id));
            if (containsCommit) {
              relatedMergeRequests.push({
                label: mr.mergeRequestIid ? `!${mr.mergeRequestIid}` : `#${mr.mrInfoSeq}`,
                requestId: mr.mrInfoSeq,
              });
            }
          } catch {
            // Ignore single MR commit-list lookup failure and keep other relations.
          }
        }),
      );

      let relatedPipeline: CommitDetailScreenData['relatedPipeline'];
      try {
        const pipelineResponse = await getBuildPipelineProjectId(getApiClient(), {
          pathParams: { projectId },
          query: {
            sha: resolvedCommitId,
            ...(selectedBranch ? { ref: selectedBranch } : {}),
          },
        });
        const pipelineInfo = (pipelineResponse?.result?.info ?? []) as BuildPipelineInfo[];
        const pipelines = (pipelineResponse?.result?.pipeline ?? []) as BuildPipelineItem[];
        const candidates = mapPipelineCandidates(
          pipelines,
          pipelineInfo[0]?.pipelineNm,
          pipelineInfo[0]?.cicdToolNm,
        );
        const normalizedBranchName = selectedBranch.trim();
        const matchingCandidates = candidates.filter((candidate) => isCommitMatch(resolvedCommitId, candidate.commitSha));
        const sameBranchCandidates = normalizedBranchName
          ? matchingCandidates.filter((candidate) => candidate.refName?.trim() === normalizedBranchName)
          : matchingCandidates;
        const representativePipeline = sortPipelineCandidates(
          sameBranchCandidates.length > 0 ? sameBranchCandidates : matchingCandidates,
        )[0];

        if (representativePipeline) {
          const detail = await fetchPipelineDetailRecord(
            projectId,
            representativePipeline.iid,
            pipelineInfo[0]?.cicdToolNm,
          ).catch(() => undefined);

          relatedPipeline = {
            iid: representativePipeline.iid,
            status: representativePipeline.status,
            startedAt: representativePipeline.startedAt,
            refName: representativePipeline.refName,
            pipelineDetail: detail && Object.keys(detail).length > 0 ? detail : undefined,
          };
        }
      } catch {
        relatedPipeline = undefined;
      }

      return {
        commitId: resolvedCommitId,
        title,
        authorName,
        committedAt,
        parentCommitId,
        relatedBranches: selectedBranch ? [selectedBranch] : [],
        relatedTags: Array.from(
          new Map(relatedTags.map((tag) => [`${tag.name}:${tag.targetSha}`, tag])).values(),
        ),
        relatedMergeRequests: Array.from(
          new Map(relatedMergeRequests.map((mr) => [String(mr.requestId), mr])).values(),
        ),
        relatedPipeline,
        changes: [],
      };
    },
  });

  const resolvedCommitId = detailData?.commitId || refValue;
  const canQueryDiff = projectId > 0
    && isValidCommitRef
    && (Boolean(detailData?.commitId) || refValue.length === 40);

  const {
    data: diffPagesResponse,
    fetchNextPage: fetchNextDiffPage,
    hasNextPage: hasNextDiffPage,
    isFetchingNextPage: isFetchingNextDiffPage,
    isFetchNextPageError: isFetchNextDiffPageError,
    status: diffQueryStatus,
  } = useInfiniteQuery({
    queryKey: [
      'repository-commit-detail-diff',
      projectId,
      resolvedCommitId,
      DEFAULT_DIFF_PAGE_SIZE,
    ],
    enabled: canQueryDiff,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getGitProjectsProjectIdRepositoryCommitsCommitIdDiff(getApiClient(), {
        pathParams: {
          projectId,
          commitId: resolvedCommitId,
        },
        query: {
          page: String(pageParam),
          perPage: String(DEFAULT_DIFF_PAGE_SIZE),
        },
      }),
    getNextPageParam: (lastPage, allPages) => resolveNextDiffPage(lastPage, allPages.length),
  });

  useEffect(() => {
    if (!hasNextDiffPage || isFetchingNextDiffPage || isFetchNextDiffPageError) {
      return;
    }

    void fetchNextDiffPage();
  }, [fetchNextDiffPage, hasNextDiffPage, isFetchNextDiffPageError, isFetchingNextDiffPage]);

  const diffChanges = useMemo(() => {
    const pages = diffPagesResponse?.pages ?? [];

    return pages.flatMap((response, pageIndex) =>
      mapDiffsToPreviews(
        resolvedCommitId,
        (response?.result?.diffList ?? []) as RepositoryDiff[],
        pageIndex + 1,
      ),
    );
  }, [diffPagesResponse?.pages, resolvedCommitId]);

  const authorNames = useMemo(
    () =>
      detailData?.authorName?.trim()
        ? [detailData.authorName.trim()]
        : [],
    [detailData?.authorName],
  );

  const { data: avatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>() } = useQuery({
    queryKey: ['repository-commit-detail-author-avatar', projectId, authorNames],
    enabled: projectId > 0 && authorNames.length > 0,
    staleTime: 0,
    queryFn: () => resolveProfilesByUserNames(authorNames, getApiClient()),
  });

  const baseData = useMemo<CommitDetailScreenData>(
    () => detailData ?? {
      commitId: refValue,
      title: isValidCommitRef ? t('fallbackTitle', { shortId: refValue.slice(0, 8) }) : t('invalidCommitId'),
      authorName: '-',
      authorAvatarUrl: undefined,
      committedAt: new Date().toISOString(),
      relatedBranches: selectedBranch ? [selectedBranch] : [],
      relatedTags: [],
      relatedMergeRequests: [],
      relatedPipeline: undefined,
      changes: [],
    },
    [detailData, isValidCommitRef, refValue, selectedBranch, t],
  );

  const data = useMemo(
    () => ({
      ...baseData,
      authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByAuthorName, baseData.authorName),
      changes: diffChanges.length > 0 ? diffChanges : baseData.changes,
    }),
    [avatarUrlByAuthorName, baseData, diffChanges],
  );

  const isMetaLoading = isValidCommitRef
    && (isProjectIdResolving || (projectId > 0 && detailQueryStatus === 'pending'));
  const isChangesLoading = isValidCommitRef
    && (
      isProjectIdResolving
      || (projectId > 0 && detailQueryStatus === 'pending')
      || (canQueryDiff && diffQueryStatus === 'pending')
    );

  const actions = useMemo(
    () =>
      createCommitDetailScreenActions({
        onBackToList: async () => {
          const queryParams = new URLSearchParams(searchParams.toString());
          queryParams.delete('projectId');
          queryParams.delete('prjId');
          const queryString = queryParams.toString();
          const query = queryString ? `?${queryString}` : '';
          router.push(`${basePath}/commits${query}`);
        },
        onOpenParentCommit: async (commitId) => {
          const queryParams = new URLSearchParams(searchParams.toString());
          queryParams.delete('projectId');
          queryParams.delete('prjId');
          queryParams.delete('tag');
          queryParams.delete('sha');
          queryParams.delete('page');
          queryParams.delete('perPage');
          const queryString = queryParams.toString();
          const query = queryString ? `?${queryString}` : '';
          router.push(`${basePath}/commits/${encodeURIComponent(commitId)}${query}`);
        },
        onOpenRelatedBranch: async (branchName) => {
          const queryParams = new URLSearchParams(searchParams.toString());
          queryParams.delete('projectId');
          queryParams.delete('prjId');
          queryParams.delete('tag');
          queryParams.delete('sha');
          queryParams.delete('path');
          queryParams.delete('page');
          queryParams.delete('perPage');
          queryParams.set('branch', branchName);
          const queryString = queryParams.toString();
          const query = queryString ? `?${queryString}` : '';
          router.push(`${basePath}/commits${query}`);
        },
        onOpenRelatedTag: async (tagName, targetSha) => {
          const queryParams = new URLSearchParams(searchParams.toString());
          queryParams.delete('projectId');
          queryParams.delete('prjId');
          queryParams.delete('path');
          queryParams.delete('page');
          queryParams.delete('perPage');
          if (selectedBranch) {
            queryParams.set('branch', selectedBranch);
          }
          queryParams.set('tag', tagName);
          queryParams.set('sha', targetSha);
          const queryString = queryParams.toString();
          const query = queryString ? `?${queryString}` : '';
          router.push(`${basePath}/commits${query}`);
        },
        onOpenRelatedMergeRequest: async (requestId) => {
          const queryParams = new URLSearchParams(searchParams.toString());
          queryParams.delete('projectId');
          queryParams.delete('prjId');
          queryParams.delete('branch');
          queryParams.delete('path');
          queryParams.delete('tag');
          queryParams.delete('sha');
          queryParams.delete('page');
          queryParams.delete('perPage');
          const queryString = queryParams.toString();
          const query = queryString ? `?${queryString}` : '';
          router.push(`${basePath}/merge-requests/${encodeURIComponent(String(requestId))}${query}`);
        },
        onOpenPipeline: async (pipelineIid) => {
          const queryParams = new URLSearchParams();
          if (selectedBranch) {
            queryParams.set('ref', selectedBranch);
          }
          if (resolvedCommitId) {
            queryParams.set('sha', resolvedCommitId);
          }
          const gitType = searchParams.get('gitType')?.trim();
          if (gitType) {
            queryParams.set('gitType', gitType);
          }
          const queryString = queryParams.toString();
          const query = queryString ? `?${queryString}` : '';
          router.push(`${basePath}/pipelines/${encodeURIComponent(pipelineIid)}${query}`);
        },
      }),
    [basePath, resolvedCommitId, router, searchParams, selectedBranch],
  );

  return (
    <CommitDetailScreen
      data={data}
      actions={actions}
      isMetaLoading={isMetaLoading}
      isChangesLoading={isChangesLoading}
    />
  );
}
