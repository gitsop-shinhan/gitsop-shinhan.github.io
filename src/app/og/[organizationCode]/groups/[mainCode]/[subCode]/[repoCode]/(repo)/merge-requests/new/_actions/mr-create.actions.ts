'use client';

import {
  createMRCreateScreenActions,
  type MRCreateLoadPayload,
  type MRCreateScreenActions,
} from '@/components/merge-requests/mr-create-screen/actions';
import { mockMRCreateScreenData } from '@/components/merge-requests/mr-create-screen/fixture';
import type {
  MRCreateBranchOption,
  MRCreatePipelineStatus,
  MRCreateScreenData,
  MRCreateTaskProjectOption,
  MRCreateTaskMilestoneDetail,
  MRCreateTaskOption,
} from '@/components/merge-requests/mr-create-screen/types';
import {
  getApiClient,
  getBuildPipelineProjectId,
  getGitMergeRequestsRequestIdApprover,
  getGitProjectProjectIdMergeRequestsCheck,
  getMngtProjectsProjectId,
  getGitProjectsProjectIdRepositoryBranches,
  getGitProjectsProjectIdRepositoryCommits,
  postGitMergeRequestsRequestIdApprover,
  postGitProjectsProjectIdMergeRequests,
} from '@/services/apis';
import {
  fetchPmsProjectColumns,
  fetchPmsProjectMilestones,
  fetchPmsProjects,
  fetchPmsProjectTaskDetail,
  fetchPmsProjectTasks,
  type PmsKanbanColumnItem,
  type PmsMilestoneItem,
  type PmsProjectItem,
  type PmsTaskItem,
} from '@/services/pms-api';
import type { PostGitProjectsProjectIdMergeRequestsRequestBody } from '@gitsop/api-sdk';
import { fetchApprovalMembersByRoute } from '@/lib/merge-requests/approval-members-group-id';
import { buildMergeRequestPmsInfo } from '@/lib/merge-requests/mr-pms-info';
import { MR_STATUS } from '@/lib/constants/mr-status';
import {
  getTaskMilestoneStatus,
  getTaskMilestoneStatusLabel,
} from '@/lib/merge-requests/task-milestone-status';
import { isPmsClosedColumn } from '@/lib/projects/pms-task-normalizer';
import { toText, toPositiveNumber } from '@/lib/normalizers/primitive';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import {
  filterSourceBranchOptionsByCreateType,
  filterTargetBranchOptionsByCreateType,
  pickDefaultTargetBranch,
} from './target-branch-options';

type CreateMRCreatePageActionsOptions = {
  push: (href: string) => void;
};

type RepositoryBranch = {
  projectId?: number;
  name?: string;
  def?: boolean;
  protect?: boolean;
  commit?: {
    id?: string;
    short_id?: string;
    title?: string;
    message?: string;
    author_name?: string;
    authored_date?: string;
    committed_date?: string;
  };
};

type RepositoryCommit = NonNullable<RepositoryBranch['commit']>;

type BuildPipelineInfo = {
  projectNm?: string;
};

type BuildPipelineItem = {
  id?: number | string;
  ref?: string;
  status?: string;
  builds?: Array<{
    result?: string;
    inProgress?: boolean;
  }>;
};

type ReviewerIdentitySource = {
  id?: string;
  name?: string;
  uniqId?: string;
  userId?: string;
  userNm?: string;
};

type ReviewerIdentity = {
  value: string;
  name: string;
};

type ApproverBootstrapUser = {
  userId: string;
  userNm: string;
  reviewId?: string;
  status: boolean;
};

type ApproverBootstrapBody = {
  type: string;
  process: {
    total: number;
    processing: number;
  };
  mrApproveUsers: ApproverBootstrapUser[];
};

type RawRecord = Record<string, unknown>;
type PluginPayloadItem = {
  use?: boolean;
  data?: unknown;
  mattermostList?: unknown;
};
type PluginCommonPayloadItem = {
  projectId?: string;
  [key: string]: unknown;
};
type PluginsInfoPayload = Record<string, PluginPayloadItem | PluginCommonPayloadItem | undefined> & {
  common?: PluginCommonPayloadItem;
};

const buildDefaultPluginPayloadItem = (pluginKey: string): PluginPayloadItem => (
  pluginKey === 'mattermost'
    ? { use: false, data: [] }
    : { use: false }
);

const STATIC_PLUGIN_KEYS = ['rinoSec', 'mattermost', 'bxmCheck', 'aiAssistants'] as const;
const UI_PLUGIN_ID_TO_PLUGIN_KEY: Record<string, string> = {
  aiAssistants: 'aiAssistants',
  rinoSec: 'rinoSec',
  mattermost: 'mattermost',
  bxmCheck: 'bxmCheck',
};
const IMMUTABLE_PLUGIN_IDS = new Set(['rinoSec']);
const DUPLICATE_BRANCH_PAIR_MESSAGE = '현재 소스 브랜치와 타겟 브랜치 조합으로 생성된 MR이 이미 있습니다. 기존 MR에서 계속 진행해 주세요.';

const normalizeTaskIdentity = (value: string) => value.trim().toLowerCase().replace(/\s+/g, '');

const normalizeIdentityKey = (value: unknown) => toText(value)?.toLowerCase();

const normalizeMrStatusCode = (raw?: string | null) => {
  if (!raw) return MR_STATUS.OPEN;
  const lower = raw.toLowerCase();
  if (lower === 'o' || lower === 'open' || lower === 'opened') return MR_STATUS.OPEN;
  if (lower === 'm' || lower === 'merged') return MR_STATUS.MERGED;
  if (lower === 'c' || lower === 'closed') return MR_STATUS.CLOSED;
  return raw;
};

const parseBooleanLike = (value: unknown): boolean | undefined => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    if (value === 1) return true;
    if (value === 0) return false;
    return undefined;
  }
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (['true', 't', 'yes', 'y', '1'].includes(normalized)) {
    return true;
  }
  if (['false', 'f', 'no', 'n', '0'].includes(normalized)) {
    return false;
  }
  return undefined;
};

const resolveCurrentUserId = (payload?: MRCreateLoadPayload | null) =>
  toText(payload?.currentUserId)?.trim() ?? '';

const normalizeProjectLabel = (project: PmsProjectItem) => {
  const pmsName = project.pmsName?.trim();
  const pmsCode = project.pmsCode?.trim();

  if (pmsName && pmsCode && pmsName !== pmsCode) {
    return `${pmsName} (${pmsCode})`;
  }

  return pmsName || pmsCode || `PMS-${project.pmsId}`;
};

const toPositiveDayDiff = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const targetDate = new Date(value);
  if (Number.isNaN(targetDate.getTime())) {
    return undefined;
  }

  const today = new Date();
  const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const normalizedTarget = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
  ).getTime();

  const diffMs = normalizedToday - normalizedTarget;
  if (diffMs <= 0) {
    return undefined;
  }

  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

const buildTaskOptionValue = (pmsId: number, taskId: number) => `${String(pmsId)}:${String(taskId)}`;

const parseTaskOptionValue = (value: string) => {
  const [rawProjectId, rawTaskId] = value.split(':');
  const projectId = Number(rawProjectId);
  const taskId = Number(rawTaskId);

  if (!Number.isFinite(projectId) || projectId <= 0 || !Number.isFinite(taskId) || taskId <= 0) {
    return null;
  }

  return { projectId, taskId };
};

const buildTaskCode = (project: PmsProjectItem, task: PmsTaskItem) => {
  const projectCode = (project.pmsCode || `PMS-${project.pmsId}`).toUpperCase();
  return task.taskId > 0 ? `${projectCode}-${task.taskId}` : projectCode;
};

const buildMilestoneDetail = (
  milestone: PmsMilestoneItem,
  taskItems: PmsTaskItem[],
  columnItems: PmsKanbanColumnItem[],
): MRCreateTaskMilestoneDetail => {
  const closedColumnIds = new Set(
    columnItems
      .filter((column) => isPmsClosedColumn(column))
      .map((column) => column.columnId),
  );
  const milestoneTaskItems = taskItems.filter((item) => item.milestoneId === milestone.milestoneId);
  const completedTaskCount = milestoneTaskItems.filter((item) => (
    typeof item.statusColumnId === 'number' && closedColumnIds.has(item.statusColumnId)
  )).length;
  const totalTaskCount = milestoneTaskItems.length;
  const progressPercent = totalTaskCount > 0
    ? Math.round((completedTaskCount / totalTaskCount) * 100)
    : 0;
  const overdueDays = progressPercent < 100 ? toPositiveDayDiff(milestone.endDate) : undefined;
  const statusLabel = getTaskMilestoneStatusLabel(getTaskMilestoneStatus({
    progressPercent,
    endDate: milestone.endDate,
  }));

  return {
    milestoneId: milestone.milestoneId,
    name: milestone.name || `Milestone ${String(milestone.milestoneId)}`,
    statusLabel,
    progressPercent,
    startDate: milestone.startDate,
    endDate: milestone.endDate,
    overdueText: typeof overdueDays === 'number' ? '만료됨' : undefined,
  };
};

const toSortedTaskOptions = (taskOptions: MRCreateTaskOption[]) => taskOptions
  .sort((left, right) => {
    const projectCompare = left.projectLabel.localeCompare(right.projectLabel, 'ko');
    if (projectCompare !== 0) {
      return projectCompare;
    }
    return left.label.localeCompare(right.label, 'ko');
  });

const toSortedTaskProjectOptions = (taskProjectOptions: MRCreateTaskProjectOption[]) => taskProjectOptions
  .sort((left, right) => left.label.localeCompare(right.label, 'ko'));

const buildTaskProjectOptions = async (
  approvedProjects: PmsProjectItem[],
): Promise<MRCreateTaskProjectOption[]> => {
  return toSortedTaskProjectOptions(
    approvedProjects
      .filter((project) => project.pmsId > 0)
      .map((project) => ({
        value: `project:${String(project.pmsId)}`,
        label: normalizeProjectLabel(project),
        projectId: project.pmsId,
      }) satisfies MRCreateTaskProjectOption),
  );
};

const buildTaskOptions = async (
  currentUserId?: string,
  options?: {
    approvedProjects?: PmsProjectItem[];
    searchKeyword?: string;
    projectId?: number;
  },
): Promise<MRCreateTaskOption[]> => {
  const searchKeyword = toText(options?.searchKeyword)?.trim();
  const approvedProjects = (
    options?.approvedProjects
    ?? await fetchPmsProjects('APPROVED')
  ).filter((project) => project.pmsId > 0);
  const uniqueApprovedProjects = Array.from(
    new Map(
      approvedProjects.map((project) => [project.pmsId, project] as const),
    ).values(),
  );
  const targetProjects = typeof options?.projectId === 'number'
    ? uniqueApprovedProjects.filter((project) => project.pmsId === options.projectId)
    : uniqueApprovedProjects;
  const projectTaskEntries = await Promise.all(
    targetProjects.map(async (project) => {
      const taskItems = await fetchPmsProjectTasks(project.pmsId, {
        ...(currentUserId ? { assigneeId: currentUserId } : {}),
        ...(searchKeyword ? { taskTitle: searchKeyword } : {}),
      });
      if (taskItems.length === 0) {
        return [];
      }

      const [milestones, columns] = await Promise.all([
        fetchPmsProjectMilestones(project.pmsId),
        fetchPmsProjectColumns(project.pmsId),
      ]);
      const milestonesById = new Map(
        milestones.map((milestone) => [milestone.milestoneId, milestone]),
      );
      const projectLabel = normalizeProjectLabel(project);

      return taskItems.map<MRCreateTaskOption>((task) => {
        const matchedMilestone = typeof task.milestoneId === 'number'
          ? milestonesById.get(task.milestoneId)
          : undefined;
        const taskCode = buildTaskCode(project, task);

        return {
          value: buildTaskOptionValue(project.pmsId, task.taskId),
          label: task.title || taskCode,
          taskCode,
          taskId: task.taskId,
          projectId: project.pmsId,
          projectLabel,
          searchText: [
            projectLabel,
            project.pmsName,
            project.pmsCode,
            taskCode,
            task.title,
          ].filter(Boolean).join(' '),
          milestone: matchedMilestone
            ? buildMilestoneDetail(matchedMilestone, taskItems, columns)
            : undefined,
        };
      });
    }),
  );

  return toSortedTaskOptions(projectTaskEntries.flat());
};

const applyPluginSelectionToPluginsInfo = (
  basePluginsInfo: PluginsInfoPayload,
  enabledPluginIds: string[],
  projectId: number,
): PluginsInfoPayload => {
  const nextPluginsInfo = clonePluginsInfo(basePluginsInfo);
  const enabledPluginIdSet = new Set(enabledPluginIds.map((pluginId) => normalizeTaskIdentity(pluginId)));
  const commonItem = nextPluginsInfo.common;

  nextPluginsInfo.common = {
    ...(commonItem ?? {}),
    projectId: String(projectId),
  };

  Object.entries(UI_PLUGIN_ID_TO_PLUGIN_KEY).forEach(([pluginId, pluginKey]) => {
    if (IMMUTABLE_PLUGIN_IDS.has(pluginId)) {
      return;
    }

    const nextUse = enabledPluginIdSet.has(normalizeTaskIdentity(pluginId));
    const existingItem = nextPluginsInfo[pluginKey] ?? {};
    const nextItem: PluginPayloadItem = pluginKey === 'mattermost'
      ? { use: nextUse }
      : {
          ...existingItem,
          use: nextUse,
        };

    if (pluginKey === 'mattermost') {
      nextItem.data = resolveMattermostPluginData(existingItem);
    }

    nextPluginsInfo[pluginKey] = nextItem;
  });

  return nextPluginsInfo;
};

const isRecord = (value: unknown): value is RawRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPluginPayloadItem = (value: unknown): value is PluginPayloadItem =>
  isRecord(value) && ('use' in value || 'data' in value || 'mattermostList' in value);

function resolveMattermostPluginData(value: unknown): unknown[] {
  if (!isRecord(value)) {
    return [];
  }

  if (Array.isArray(value.data)) {
    return value.data;
  }

  if (Array.isArray(value.mattermostList)) {
    return value.mattermostList;
  }

  return [];
}

const buildDefaultPluginsInfo = (): PluginsInfoPayload => (
  Object.fromEntries(
    STATIC_PLUGIN_KEYS.map((pluginKey) => [pluginKey, buildDefaultPluginPayloadItem(pluginKey)]),
  ) as PluginsInfoPayload
);

const clonePluginsInfo = (pluginsInfo: PluginsInfoPayload): PluginsInfoPayload => (
  Object.fromEntries(
    Object.entries(pluginsInfo).map(([pluginKey, pluginItem]) => {
      if (pluginKey === 'common' && isRecord(pluginItem)) {
        return [pluginKey, { ...pluginItem }] as const;
      }

      return [
        pluginKey,
        pluginKey === 'mattermost'
          ? {
              ...(isPluginPayloadItem(pluginItem) && typeof pluginItem.use === 'boolean'
                ? { use: pluginItem.use }
                : {}),
              ...(isPluginPayloadItem(pluginItem)
                ? { data: resolveMattermostPluginData(pluginItem) }
                : {}),
            } satisfies PluginPayloadItem
          : {
              ...(isPluginPayloadItem(pluginItem) && typeof pluginItem.use === 'boolean'
                ? { use: pluginItem.use }
                : {}),
              ...(isPluginPayloadItem(pluginItem) && Object.prototype.hasOwnProperty.call(pluginItem, 'data')
                ? { data: pluginItem.data }
                : {}),
            } satisfies PluginPayloadItem,
      ] as const;
    }),
  ) as PluginsInfoPayload
);

const readPluginsInfoFromProject = (project?: RawRecord): PluginsInfoPayload | null => {
  const rawCandidates: unknown[] = [
    project?.pluginsInfo,
    project?.pluginInfo,
    project?.plugins,
  ];

  for (const rawCandidate of rawCandidates) {
    if (!isRecord(rawCandidate)) {
      continue;
    }

    const parsedEntries = Object.entries(rawCandidate)
      .map(([rawPluginKey, rawPluginValue]) => {
        const pluginKey = rawPluginKey.trim();
        if (!pluginKey) {
          return null;
        }

        if (pluginKey === 'common' && isRecord(rawPluginValue)) {
          return [pluginKey, { ...rawPluginValue }] as [string, PluginCommonPayloadItem];
        }

        if (isRecord(rawPluginValue)) {
          const use = parseBooleanLike(rawPluginValue.use);
          const pluginItem: PluginPayloadItem = pluginKey === 'mattermost'
            ? {
                ...(typeof use === 'boolean' ? { use } : {}),
                ...(Object.keys(rawPluginValue).some((key) => key === 'data' || key === 'mattermostList')
                  ? { data: resolveMattermostPluginData(rawPluginValue) }
                  : {}),
              }
            : {
                ...(typeof use === 'boolean' ? { use } : {}),
                ...(Object.prototype.hasOwnProperty.call(rawPluginValue, 'data')
                  ? { data: rawPluginValue.data }
                  : {}),
              };
          return [pluginKey, pluginItem] as [string, PluginPayloadItem];
        }

        const use = parseBooleanLike(rawPluginValue);
        if (typeof use !== 'boolean') {
          return null;
        }
        return [pluginKey, { use } satisfies PluginPayloadItem] as [string, PluginPayloadItem];
      })
      .filter((entry): entry is [string, PluginPayloadItem | PluginCommonPayloadItem] => Boolean(entry));

    if (parsedEntries.length > 0) {
      return Object.fromEntries(parsedEntries) as PluginsInfoPayload;
    }
  }

  return null;
};

const resolveEnabledPluginIdsFromProjectSettings = (pluginsInfo: PluginsInfoPayload | null) => {
  const defaultEnabledPluginIds = mockMRCreateScreenData.initialValues?.enabledPluginIds
    ?? mockMRCreateScreenData.pluginOptions.map((plugin) => plugin.id);

  if (!pluginsInfo) {
    return defaultEnabledPluginIds;
  }

  const enabledPluginIds = mockMRCreateScreenData.pluginOptions
    .filter((plugin) => {
      const pluginKey = UI_PLUGIN_ID_TO_PLUGIN_KEY[plugin.id];
      if (!pluginKey) {
        return plugin.defaultEnabled;
      }
      const pluginItem = pluginsInfo[pluginKey];
      return isPluginPayloadItem(pluginItem) && pluginItem.use === true;
    })
    .map((plugin) => plugin.id);

  return enabledPluginIds;
};

const buildApproverBootstrapBody = (
  approverIds: string[],
  approverNameById: Map<string, string>,
): ApproverBootstrapBody | null => {
  if (approverIds.length === 0) {
    return null;
  }
  return {
    type: 'target',
    process: {
      total: approverIds.length,
      processing: 0,
    },
    mrApproveUsers: approverIds.map((approverId) => ({
      userId: approverId,
      userNm: approverNameById.get(approverId) ?? approverId,
      status: false,
    })),
  };
};

const mergeApproverReviewIds = (
  approverBody: ApproverBootstrapBody,
  existingUsers: Array<{ userId?: string; reviewId?: string }>,
): ApproverBootstrapBody => {
  // 상태 전이 메모(생성 후 approver 재전송):
  // - 목적: 생성 API가 부여한 reviewId를 후속 approver POST에서 보존.
  // - 키: userId(대소문자 무시) 매칭.
  // - 전이: mrApproveUsers[*].reviewId는 기존 값이 있으면 유지, 없으면 미설정 유지.
  const reviewIdByUserKey = new Map<string, string>();
  existingUsers.forEach((user) => {
    const userKey = normalizeIdentityKey(user.userId);
    if (!userKey || !user.reviewId) {
      return;
    }
    reviewIdByUserKey.set(userKey, user.reviewId);
  });

  return {
    ...approverBody,
    mrApproveUsers: approverBody.mrApproveUsers.map((user) => {
      const reviewId = reviewIdByUserKey.get(normalizeIdentityKey(user.userId) ?? '');
      return reviewId
        ? {
            ...user,
            reviewId,
          }
        : user;
    }),
  };
};

const toPipelineStatus = (pipeline?: BuildPipelineItem): MRCreatePipelineStatus => {
  if (!pipeline) return 'no_pipeline';

  const normalized = pipeline.status?.trim().toLowerCase();
  if (normalized === 'success' || normalized === 'passed' || normalized === 'succeeded') {
    return 'passed';
  }
  if (normalized === 'failed' || normalized === 'failure' || normalized === 'error') {
    return 'failed';
  }
  if (normalized === 'running' || normalized === 'in_progress' || normalized === 'inprogress') {
    return 'running';
  }
  if (normalized === 'pending' || normalized === 'created' || normalized === 'waiting') {
    return 'pending';
  }
  if (normalized === 'canceled' || normalized === 'cancelled' || normalized === 'aborted') {
    return 'canceled';
  }

  const firstBuild = pipeline.builds?.[0];
  if (!firstBuild) {
    return 'no_pipeline';
  }
  if (firstBuild.inProgress) {
    return 'running';
  }

  const buildResult = firstBuild.result?.trim().toUpperCase();
  if (buildResult === 'SUCCESS') return 'passed';
  if (buildResult === 'FAILURE') return 'failed';
  if (buildResult === 'ABORTED') return 'canceled';
  return 'no_pipeline';
};

const buildRepoBasePath = (payload: MRCreateLoadPayload) => {
  return buildRepositoryBasePath({
    organizationCode: payload.organizationCode,
    mainCode: payload.mainCode,
    subCode: payload.subCode,
    repoCode: payload.repoCode,
  });
};

const buildSharedQueryString = (payload: MRCreateLoadPayload) => {
  const query = new URLSearchParams();
  if (payload.gitType) {
    query.set('gitType', payload.gitType);
  }
  return query.toString();
};

const buildMergeRequestListPath = (payload: MRCreateLoadPayload) => {
  const basePath = buildRepoBasePath(payload);
  const queryString = buildSharedQueryString(payload);
  return `${basePath}/merge-requests${queryString ? `?${queryString}` : ''}`;
};

const buildMergeRequestDetailPath = (payload: MRCreateLoadPayload, requestId: string) => {
  const basePath = buildRepoBasePath(payload);
  const queryString = buildSharedQueryString(payload);
  return `${basePath}/merge-requests/${encodeURIComponent(requestId)}${queryString ? `?${queryString}` : ''}`;
};

const selectLatestPipelineByBranch = (pipelines: BuildPipelineItem[]) => {
  const sorted = [...pipelines].sort((left, right) => Number(right.id ?? 0) - Number(left.id ?? 0));
  const map = new Map<string, BuildPipelineItem>();

  sorted.forEach((pipeline) => {
    const ref = toText(pipeline.ref);
    if (!ref || map.has(ref)) {
      return;
    }
    map.set(ref, pipeline);
  });

  return map;
};

const mapBranchOption = (
  branch: RepositoryBranch,
  latestCommitByBranch: Map<string, RepositoryCommit>,
  latestPipelineByBranch: Map<string, BuildPipelineItem>,
  avatarUrlByAuthorName: Map<string, ResolvedProfileEntry>,
): MRCreateBranchOption | null => {
  const branchName = toText(branch.name);
  if (!branchName) {
    return null;
  }

  const commit = latestCommitByBranch.get(branchName) ?? branch.commit;
  const shortSha = toText(commit?.short_id)
    ?? toText(commit?.id)?.slice(0, 8);
  const commitTitle = toText(commit?.title)
    ?? toText(commit?.message)
    ?? `${branchName} latest commit`;
  const commitAuthor = toText(commit?.author_name) ?? 'Unknown';
  const commitDate = toText(commit?.authored_date) ?? toText(commit?.committed_date);

  return {
    value: branchName,
    label: branchName,
    disabled: false,
    commit: {
      sha: toText(commit?.id),
      title: commitTitle,
      authorName: commitAuthor,
      authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByAuthorName, commitAuthor),
      authoredAt: commitDate,
      shortSha,
      pipelineStatus: toPipelineStatus(latestPipelineByBranch.get(branchName)),
    },
  };
};

const loadLatestCommitForBranch = async (
  projectId: number,
  branchName: string,
) => {
  const response = await getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
    pathParams: { projectId },
    query: {
      branchName,
      perPage: '1',
    },
  });
  return (response?.result?.commits ?? [])[0] as RepositoryCommit | undefined;
};

const getDefaultSourceBranch = (branchNames: string[], targetBranch: string) => (
  branchNames.find((branchName) => branchName !== targetBranch) ?? branchNames[0] ?? ''
);

const resolveRequestedBranch = (
  requestedBranch: string | undefined,
  branchNameSet: Set<string>,
) => {
  const normalizedBranch = toText(requestedBranch);
  if (!normalizedBranch) {
    return undefined;
  }
  if (!branchNameSet.has(normalizedBranch)) {
    return undefined;
  }
  return normalizedBranch;
};

const toReviewerIdentity = (user: ReviewerIdentitySource): ReviewerIdentity | null => {
  const value = toText(user.userId) ?? toText(user.id) ?? toText(user.uniqId);
  if (!value) {
    return null;
  }
  const name = toText(user.userNm) ?? toText(user.name) ?? value;
  return { value, name };
};

const mapReviewerOptions = (users: ReviewerIdentitySource[]) => {
  const seen = new Set<string>();
  return users
    .map((user) => {
      const identity = toReviewerIdentity(user);
      if (!identity || seen.has(identity.value)) {
        return null;
      }
      seen.add(identity.value);
      return {
        value: identity.value,
        label: identity.name === identity.value
          ? identity.name
          : `${identity.name} (${identity.value})`,
        tagLabel: identity.name,
      };
    })
    .filter((option): option is { value: string; label: string; tagLabel: string } => Boolean(option));
};

const createEmptyData = (repoCode: string, message?: string): MRCreateScreenData => ({
  repository: {
    id: '',
    name: repoCode || '-',
  },
  repositoryErrorMessage: message,
  sourceBranches: [],
  targetBranches: [],
  reviewerOptions: [],
  taskOptions: [],
  isTaskOptionsLoading: false,
  pluginOptions: mockMRCreateScreenData.pluginOptions,
  branchPairRules: [],
  titleMinLength: mockMRCreateScreenData.titleMinLength,
  titleMaxLength: mockMRCreateScreenData.titleMaxLength,
  initialValues: {
    sourceBranch: '',
    targetBranch: '',
    title: '',
    description: '',
    approverIds: [],
    deleteSourceBranch: false,
    isDraft: false,
    enabledPluginIds: mockMRCreateScreenData.pluginOptions
      .filter((plugin) => plugin.defaultEnabled)
      .map((plugin) => plugin.id),
  },
});

const withBranchPairRule = async ({
  data,
  projectId,
  sourceBranch,
  targetBranch,
}: {
  data: MRCreateScreenData;
  projectId: number;
  sourceBranch?: string;
  targetBranch?: string;
}): Promise<MRCreateScreenData> => {
  const normalizedSourceBranch = toText(sourceBranch)?.trim() ?? '';
  const normalizedTargetBranch = toText(targetBranch)?.trim() ?? '';
  const baseBranchPairRules = (data.branchPairRules ?? []).filter((rule) => rule.code !== 'already_exists');

  if (!normalizedSourceBranch || !normalizedTargetBranch || projectId <= 0) {
    return {
      ...data,
      branchPairRules: baseBranchPairRules,
    };
  }

  try {
    const response = await getGitProjectProjectIdMergeRequestsCheck(getApiClient(), {
      pathParams: { projectId },
      query: {
        sourceBranch: normalizedSourceBranch,
        targetBranch: normalizedTargetBranch,
        search: '',
      },
    });

    const existingMrId = toText(response?.result?.mrStatus?.mrId)?.trim() ?? '';
    const normalizedMrStatus = normalizeMrStatusCode(response?.result?.mrStatus?.mrStatus ?? null);

    if (!existingMrId || normalizedMrStatus !== MR_STATUS.OPEN) {
      return {
        ...data,
        branchPairRules: baseBranchPairRules,
      };
    }

    return {
      ...data,
      branchPairRules: [
        ...baseBranchPairRules,
        {
          sourceBranch: normalizedSourceBranch,
          targetBranch: normalizedTargetBranch,
          code: 'already_exists',
          message: DUPLICATE_BRANCH_PAIR_MESSAGE,
        },
      ],
    };
  } catch (error) {
    console.error('[MR Create] Failed to check duplicate merge request branch pair.', error);
    return {
      ...data,
      branchPairRules: baseBranchPairRules,
    };
  }
};

export const createMRCreatePageActions = (
  options: CreateMRCreatePageActionsOptions,
): MRCreateScreenActions => {
  let latestLoadPayload: MRCreateLoadPayload | null = null;
  let latestRepositoryName = '';
  let latestReviewerNameById = new Map<string, string>();
  let latestProjectPluginsInfo: PluginsInfoPayload = buildDefaultPluginsInfo();
  let latestTaskOptionByValue = new Map<string, MRCreateTaskOption>();
  let latestApprovedProjects: PmsProjectItem[] = [];
  let latestScreenData: MRCreateScreenData | null = null;
  let latestPipelineByBranch = new Map<string, BuildPipelineItem>();
  let latestAvatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>();
  let latestSelectedSourceBranch = '';
  let latestSelectedTargetBranch = '';

  const requirePayload = () => {
    if (!latestLoadPayload) {
      throw new Error('MR 생성 컨텍스트가 없습니다. onLoadForm을 먼저 호출해주세요.');
    }
    return latestLoadPayload;
  };

  const updateLatestBranchCommit = async (branchName: string) => {
    const payload = requirePayload();
    const normalizedBranchName = toText(branchName)?.trim();
    if (!normalizedBranchName || !latestScreenData) {
      return undefined;
    }

    const latestCommit = await loadLatestCommitForBranch(payload.projectId, normalizedBranchName);
    const commitAuthor = toText(latestCommit?.author_name)?.trim();
    let avatarUrlByAuthorName = latestAvatarUrlByAuthorName;
    if (commitAuthor && !avatarUrlByAuthorName.has(commitAuthor)) {
      const resolvedProfiles = await resolveProfilesByUserNames([commitAuthor], getApiClient());
      avatarUrlByAuthorName = new Map([...avatarUrlByAuthorName, ...resolvedProfiles]);
      latestAvatarUrlByAuthorName = avatarUrlByAuthorName;
    }

    const latestCommitByBranch = latestCommit
      ? new Map<string, RepositoryCommit>([
          [normalizedBranchName, latestCommit],
        ])
      : new Map<string, RepositoryCommit>();

    const remapBranches = (branches: MRCreateBranchOption[]) => branches.map((branchOption) => {
      const branch = {
        name: branchOption.value,
        commit: branchOption.commit
          ? {
            id: branchOption.commit.sha,
            short_id: branchOption.commit.shortSha,
            title: branchOption.commit.title,
            author_name: branchOption.commit.authorName,
            authored_date: branchOption.commit.authoredAt,
          }
          : undefined,
      } satisfies RepositoryBranch;

      return mapBranchOption(
        branch,
        latestCommitByBranch,
        latestPipelineByBranch,
        avatarUrlByAuthorName,
      ) ?? branchOption;
    });

      latestScreenData = await withBranchPairRule({
        data: {
          ...latestScreenData,
          sourceBranches: remapBranches(latestScreenData.sourceBranches),
          targetBranches: remapBranches(latestScreenData.targetBranches),
        },
        projectId: payload.projectId,
        sourceBranch: latestSelectedSourceBranch,
        targetBranch: latestSelectedTargetBranch,
      });

      return latestScreenData;
    };

  return createMRCreateScreenActions({
    // UI 연동:
    // - MR 생성 페이지 최초 진입 시 폼/브랜치 데이터 로딩
    // - 로딩 실패 후 "다시 시도" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - getGitProjectsProjectIdRepositoryBranches(projectId)
    // - getBuildPipelineProjectId(projectId) (브랜치 최신 파이프라인 상태 표시 보강)
    // - getGitProjectsProjectIdUsers(projectId, { gitType }) (리뷰어 후보 목록)
    onLoadForm: async (payload, callbacks) => {
      latestLoadPayload = payload;
      latestTaskOptionByValue = new Map();
      latestApprovedProjects = [];

      if (payload.projectId <= 0) {
        const emptyData = createEmptyData(payload.repoCode, 'projectId가 없어 MR 생성 정보를 불러올 수 없습니다.');
        callbacks?.onUpdate?.(emptyData);
        callbacks?.onComplete?.(emptyData);
        return emptyData;
      }

      const [branchesResponse, pipelineResponse, approvalMembers, mngtProjectResponse] = await Promise.all([
        getGitProjectsProjectIdRepositoryBranches(getApiClient(), {
          pathParams: { projectId: payload.projectId },
        }),
        getBuildPipelineProjectId(getApiClient(), {
          pathParams: { projectId: payload.projectId },
        }).catch(() => undefined),
        fetchApprovalMembersByRoute({
          mainCode: payload.mainCode,
          subCode: payload.subCode,
        }).catch(() => []),
        getMngtProjectsProjectId(getApiClient(), {
          pathParams: { projectId: payload.projectId },
        }).catch(() => undefined),
      ]);

      const branches = (branchesResponse?.result?.branches ?? []) as RepositoryBranch[];
      const pipelines = (pipelineResponse?.result?.pipeline ?? []) as BuildPipelineItem[];
      const pipelineInfos = (pipelineResponse?.result?.info ?? []) as BuildPipelineInfo[];
      latestPipelineByBranch = selectLatestPipelineByBranch(pipelines);
      const branchAuthorNames = Array.from(
        new Set(
          branches
            .map((branch) => toText(branch.commit?.author_name)?.trim())
            .filter(Boolean) as string[],
        ),
      );
      latestAvatarUrlByAuthorName = branchAuthorNames.length > 0
        ? await resolveProfilesByUserNames(branchAuthorNames, getApiClient())
        : new Map<string, ResolvedProfileEntry>();
      const latestCommitByBranch = new Map<string, RepositoryCommit>();
      const branchOptions = branches
        .map((branch) => mapBranchOption(branch, latestCommitByBranch, latestPipelineByBranch, latestAvatarUrlByAuthorName))
        .filter((branch): branch is MRCreateBranchOption => Boolean(branch));
      const sourceBranchOptions = filterSourceBranchOptionsByCreateType(payload.mrCreateType, branchOptions);
      const targetBranchOptions = filterTargetBranchOptionsByCreateType(payload.mrCreateType, branchOptions);
      const sourceBranchNames = sourceBranchOptions.map((branch) => branch.value);
      const targetBranchNames = targetBranchOptions.map((branch) => branch.value);
      const sourceBranchNameSet = new Set(sourceBranchNames);
      const targetBranchNameSet = new Set(targetBranchNames);
      const reviewerOptions = mapReviewerOptions(approvalMembers);
      latestReviewerNameById = new Map(
        approvalMembers
          .map((user) => toReviewerIdentity(user))
          .filter((identity): identity is ReviewerIdentity => Boolean(identity))
          .map((identity) => [identity.value, identity.name]),
      );

      const requestedTargetBranch = resolveRequestedBranch(payload.targetBranch, targetBranchNameSet);
      const requestedSourceBranch = resolveRequestedBranch(payload.sourceBranch, sourceBranchNameSet);
      const repositoryDefaultBranch = toText(
        branches.find((branch) => branch.def && toText(branch.name))?.name,
      );

      const defaultTargetBranch = requestedTargetBranch
        ?? pickDefaultTargetBranch(targetBranchNames, repositoryDefaultBranch);
      const defaultSourceBranch = requestedSourceBranch
        ?? getDefaultSourceBranch(sourceBranchNames, defaultTargetBranch);
      const repositoryName = toText(pipelineInfos[0]?.projectNm) ?? payload.repoCode;
      latestRepositoryName = repositoryName;
      const mngtProject = mngtProjectResponse?.result?.project as RawRecord | undefined;
      const projectPluginsInfo = readPluginsInfoFromProject(mngtProject);
      latestProjectPluginsInfo = projectPluginsInfo ?? buildDefaultPluginsInfo();
      const initialEnabledPluginIds = resolveEnabledPluginIdsFromProjectSettings(
        projectPluginsInfo,
      );

      latestSelectedSourceBranch = defaultSourceBranch;
      latestSelectedTargetBranch = defaultTargetBranch;

      const baseData: MRCreateScreenData = await withBranchPairRule({
        data: {
          repository: {
            id: String(payload.projectId),
            name: repositoryName || payload.repoCode,
            path: `${payload.mainCode} / ${payload.subCode} / ${payload.repoCode}`,
            branchCount: branchOptions.length,
          favorite: true,
        },
        sourceBranches: sourceBranchOptions,
        targetBranches: targetBranchOptions,
        reviewerOptions,
        taskOptions: [],
        isTaskOptionsLoading: true,
        pluginOptions: mockMRCreateScreenData.pluginOptions,
        branchPairRules: [],
          titleMinLength: mockMRCreateScreenData.titleMinLength,
          titleMaxLength: mockMRCreateScreenData.titleMaxLength,
          initialValues: {
            sourceBranch: defaultSourceBranch,
            targetBranch: defaultTargetBranch,
          title: payload.title ?? '',
          description: payload.description ?? '',
          approverIds: [],
          taskValue: undefined,
          deleteSourceBranch: false,
            isDraft: false,
            enabledPluginIds: initialEnabledPluginIds,
          },
        },
        projectId: payload.projectId,
        sourceBranch: defaultSourceBranch,
        targetBranch: defaultTargetBranch,
      });

      latestScreenData = baseData;
      callbacks?.onUpdate?.(baseData);

      const currentUserId = resolveCurrentUserId(payload);
      latestApprovedProjects = await fetchPmsProjects('APPROVED').catch((error) => {
        console.error('[MR Create] Failed to load approved PMS projects.', error);
        return [] as PmsProjectItem[];
      });
      await buildTaskProjectOptions(latestApprovedProjects).catch((error) => {
        console.error('[MR Create] Failed to load PMS task project options.', error);
        return [] as MRCreateTaskProjectOption[];
      });
      const taskOptions = await buildTaskOptions(currentUserId, {
        approvedProjects: latestApprovedProjects,
      }).catch((error) => {
        console.error('[MR Create] Failed to load PMS task options.', error);
        return [] as MRCreateTaskOption[];
      });
      latestTaskOptionByValue = new Map(taskOptions.map((task) => [task.value, task]));

      const nextData: MRCreateScreenData = {
        ...baseData,
        taskOptions,
        isTaskOptionsLoading: false,
      };

      latestScreenData = nextData;
      callbacks?.onUpdate?.(nextData);
      callbacks?.onComplete?.(nextData);
      return nextData;
    },

    onSearchTaskProjects: async (keyword) => {
      const normalizedKeyword = toText(keyword)?.trim();

      const candidateProjects = normalizedKeyword
        ? await fetchPmsProjects('APPROVED', { projectName: normalizedKeyword }).catch((error) => {
            console.error('[MR Create] Failed to search PMS projects.', error);
            return [] as PmsProjectItem[];
          })
        : latestApprovedProjects;

      const taskProjectOptions = await buildTaskProjectOptions(candidateProjects);
      return taskProjectOptions;
    },

    onSearchTasks: async ({ keyword, projectId }) => {
      const normalizedKeyword = toText(keyword)?.trim();
      if (!normalizedKeyword || !Number.isFinite(projectId) || projectId <= 0) {
        return [];
      }

      const currentUserId = resolveCurrentUserId(latestLoadPayload);
      if (latestApprovedProjects.length === 0) {
        latestApprovedProjects = await fetchPmsProjects('APPROVED').catch((error) => {
          console.error('[MR Create] Failed to refresh approved PMS projects.', error);
          return [] as PmsProjectItem[];
        });
      }

      const taskOptions = await buildTaskOptions(currentUserId, {
        approvedProjects: latestApprovedProjects,
        searchKeyword: normalizedKeyword,
        projectId,
      });

      taskOptions.forEach((taskOption) => {
        latestTaskOptionByValue.set(taskOption.value, taskOption);
      });

      return taskOptions;
    },

    onResolveTaskMilestone: async (taskValue) => {
      const parsed = parseTaskOptionValue(taskValue);
      if (!parsed) {
        return null;
      }

      const taskDetail = await fetchPmsProjectTaskDetail(parsed.projectId, parsed.taskId);
      if (typeof taskDetail.milestoneId !== 'number' || taskDetail.milestoneId <= 0) {
        return null;
      }

      const [milestones, columns, milestoneTasks] = await Promise.all([
        fetchPmsProjectMilestones(parsed.projectId),
        fetchPmsProjectColumns(parsed.projectId),
        fetchPmsProjectTasks(parsed.projectId, { milestoneId: taskDetail.milestoneId }),
      ]);
      const milestone = milestones.find((item) => item.milestoneId === taskDetail.milestoneId);

      if (!milestone) {
        return null;
      }

      return buildMilestoneDetail(milestone, milestoneTasks, columns);
    },

    // UI 연동:
    // - 소스 브랜치 선택 변경
    // 권장 API(@gitsop/api-sdk):
    // - getGitProjectProjectIdMergeRequestsCheck(projectId, { sourceBranch, targetBranch })
    //   (브랜치 조합 중복 MR 검사 시)
    onChangeSourceBranch: async (sourceBranch) => {
      latestSelectedSourceBranch = sourceBranch;
      return updateLatestBranchCommit(sourceBranch);
    },

    // UI 연동:
    // - 타겟 브랜치 선택 변경
    // 권장 API(@gitsop/api-sdk):
    // - getGitProjectProjectIdMergeRequestsCheck(projectId, { sourceBranch, targetBranch })
    //   (브랜치 조합 중복 MR 검사 시)
    onChangeTargetBranch: async (targetBranch) => {
      latestSelectedTargetBranch = targetBranch;
      return updateLatestBranchCommit(targetBranch);
    },

    // UI 연동:
    // - 하단 "취소" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - 없음 (화면 라우팅)
    onCancel: async () => {
      const payload = requirePayload();
      options.push(buildMergeRequestListPath(payload));
    },

    // UI 연동:
    // - 하단 "MR 생성" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - postGitProjectsProjectIdMergeRequests(projectId, body)
    onCreate: async (formValues) => {
      // 상태 전이 메모(onCreate):
      // 1) approverIds.length === 0
      //    - create API만 호출, approver 부트스트랩 없음.
      // 2) approverIds.length > 0
      //    - create API 후 approver API로 승인자 전원을 status=false(미리뷰) 등록.
      //    - process.total은 승인자 수, process.processing은 0으로 유지.
      // 3) approver 후속 호출 실패
      //    - MR 생성 성공 상태는 유지(생성 실패로 롤백하지 않음).
      const payload = requirePayload();
      if (payload.projectId <= 0) {
        throw new Error('projectId가 없어 MR을 생성할 수 없습니다.');
      }

      const approverBody = buildApproverBootstrapBody(formValues.approverIds, latestReviewerNameById);
      const selectedTask = formValues.taskValue
        ? latestTaskOptionByValue.get(formValues.taskValue)
        : undefined;
      const selectedTaskProject = selectedTask
        ? latestApprovedProjects.find((project) => project.pmsId === selectedTask.projectId)
        : undefined;
      const pmsInfo = buildMergeRequestPmsInfo({
        issuId: selectedTask?.taskCode,
        milestone: selectedTask?.milestone?.name,
        pmsId: selectedTask?.projectId,
        pmsCode: selectedTaskProject?.pmsCode,
        taskId: selectedTask?.taskId,
        milestoneId: selectedTask?.milestone?.milestoneId,
      });
      const requestBody = {
        prjNm: latestRepositoryName || payload.repoCode,
        sourceBranchNm: formValues.sourceBranch,
        targetBranchNm: formValues.targetBranch,
        mrTitle: formValues.title,
        mrDesc: formValues.description,
        delYn: formValues.deleteSourceBranch ? 'Y' : 'N',
        pmsInfo,
        pluginsInfo: applyPluginSelectionToPluginsInfo(
          latestProjectPluginsInfo,
          formValues.enabledPluginIds,
          payload.projectId,
        ),
        approveInfo: approverBody ?? {},
      } satisfies Omit<PostGitProjectsProjectIdMergeRequestsRequestBody, 'pluginsInfo' | 'pmsInfo'> & {
        pluginsInfo: PluginsInfoPayload;
        pmsInfo: ReturnType<typeof buildMergeRequestPmsInfo>;
      };

      const response = await postGitProjectsProjectIdMergeRequests(getApiClient(), {
        pathParams: { projectId: payload.projectId },
        body: requestBody as PostGitProjectsProjectIdMergeRequestsRequestBody,
      });

      const createdRequestId = toPositiveNumber(response?.result?.res?.mrInfoSeq);
      const createResultMessage = toText(response?.resultMessage)?.trim() ?? '';
      if (!createdRequestId) {
        throw new Error(createResultMessage || 'MR 생성에 실패했습니다. 다시 시도해 주세요.');
      }

      if (approverBody) {
        // 정책 변경:
        // - 생성 직후 approver API에 reviewer 전원을 status=false(미리뷰)로 명시 등록한다.
        // - 생성 API가 reviewId를 생성했을 수 있으므로, 가능하면 기존 reviewId를 보존해 재전송한다.
        let resolvedApproverBody = approverBody;
        try {
          const approverResponse = await getGitMergeRequestsRequestIdApprover(getApiClient(), {
            pathParams: { requestId: createdRequestId },
          });
          const existingApproverUsers = (
            approverResponse?.result?.mrApproveInfoVo?.mrApproveUsers ?? []
          ) as Array<{ userId?: string; reviewId?: string }>;
          resolvedApproverBody = mergeApproverReviewIds(approverBody, existingApproverUsers);
        } catch {
          // approver GET 실패 시 reviewId 보존 단계만 생략하고 기본 payload로 진행.
        }

        try {
          await postGitMergeRequestsRequestIdApprover(getApiClient(), {
            pathParams: { requestId: createdRequestId },
            body: resolvedApproverBody,
          });
        } catch (error) {
          // MR은 이미 생성된 상태이므로 approver 부트스트랩 실패로 생성 전체를 실패 처리하지 않는다.
          console.error('[MR Create] Failed to initialize approver list after MR creation.', error);
        }
      }

      options.push(buildMergeRequestDetailPath(payload, String(createdRequestId)));
    },
  });
};
