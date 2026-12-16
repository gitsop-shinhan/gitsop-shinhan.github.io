'use client';

import {
  createMergeRequestDetailActions,
  type MRDetailCommentPayload,
  type MRDetailCommentUpdatePayload,
  type MRDetailLoadPayload,
  type MergeRequestDetailActions,
} from '@/components/merge-requests/mr-detail-screen/actions';
import type {
  MRCreateTaskMilestoneDetail,
  MRCreateTaskOption,
  MRCreateTaskProjectOption,
} from '@/components/merge-requests/mr-create-screen/types';
import type {
  MergeRequestDetailData,
  MergeRequestLinkedMilestoneSummary,
  MergeRequestLinkedTicketSummary,
  MergeRequestMergeOptions,
  MergeRequestMilestoneStatus,
  MergeRequestRejectedApprovalEntry,
  MergeRequestReview,
  MergeRequestTestApproveStatus,
} from '@/components/merge-requests/mr-detail-screen/types';
import {
  getMatchedTagNames,
  selectRepresentativePipelineStatus,
  type BuildPipelineInfo,
  type BuildPipelineItem,
  type RepositoryTag,
} from '@/lib/commits/commit-list-enrichment';
import {
  getApiClient,
  getGitMergeRequestsRequestId,
  getGitMergeRequestsRequestIdApprover,
  getGitMergeRequestsRequestIdNoti,
  getGitProjectProjectIdMergeRequestsRequestId,
  getGitProjectProjectIdMergeRequestsRequestIdCheck,
  getGitProjectsProjectIdMergeRequestsRequestIdCommits,
  getGitProjectsProjectIdMergeRequestsRequestIdNewdiff,
  getGitProjectsProjectIdRepositoryBranches,
  getGitProjectsProjectIdRepositoryTags,
  getGitProjectsMergeReviews,
  getUserActivity,
  getMgntUserUserIdByUserId,
  postGitMergeRequestsRequestIdApprover,
  postGitProjectsMergeRequestsRequestIdClose,
  postGitProjectsMergeRequestsRequestIdApprove,
  getBuildPipelineProjectId,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry,
  getMngtSec,
  postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay,
  updateGitProjectsMergeReviewsReviewId,
  updateGitProjectsProjectIdMergeRequests,
} from '@/services/apis';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import {
  buildMergeRequestPmsInfo,
  mergeMergeRequestPmsInfo,
  resolveMergeRequestPmsLinkContext,
  resolveProjectMrPmsInfo,
  type MergeRequestPmsInfo,
} from '@/lib/merge-requests/mr-pms-info';
import { resolveLinkedTicketSummaryLabel } from '@/lib/merge-requests/linked-ticket-summary-label';
import { resolveProjectMrCoreField } from '@/lib/merge-requests/project-mr-core-fields';
import { resolveProjectMrDetailRequestId } from '@/lib/merge-requests/project-mr-detail-request-id';
import { resolveProjectMrProjectId } from '@/lib/merge-requests/project-mr-project-id';
import { RINO_SEC_PLUGIN_KEY } from '@/lib/utils/merge-request-plugins';
import {
  type ProjectMemberItem,
} from '@/services/project-members-api';
import { fetchApprovalMembersByRoute } from '@/lib/merge-requests/approval-members-group-id';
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
import type {
  PipelineListItem,
  PipelineListStage,
  PipelineListStageJob,
  PipelineListStatus,
} from '@/components/pipelines/pipeline-list-screen/types';
import type { PipelineRetryPayload } from '@/components/pipelines/pipeline-list-screen/actions';
import {
  hasIdentity,
  type CurrentUserIdentity,
} from '@/lib/auth/user-identity';
import { toRecord, toText } from '@/lib/normalizers/primitive';
import {
  collectActivityRequiredApis,
  mapActivityListToReviewData,
  type ActivityListItem,
  type ActivityPipelineInfo,
  type ActivitySecurityPipelineInfo,
} from '@/lib/activity/review-threads';
import {
  collectActivityLatestReviewTargets,
  overlayActivityLatestReviewComments,
  type ActivityLatestReviewItem,
} from '@/lib/activity/latest-review-comments';
import {
  collectMilestoneTaskIds,
  fetchMilestoneTemplateLabelMapsByTaskIds,
  resolveActivityMilestoneTemplateLabels,
} from '@/lib/activity/milestone-template-labels';
import {
  applyMrDetailInlineDiffItems,
  applyMrDetailInlineDiffRefs,
  applyMrDetailInlineDiffMeta,
  applyMrDetailInlineDiffThreads,
  createMrDetailInlineDiffContextState,
  resolveMrDetailInlineDiffContextByState,
} from '@/lib/activity/mr-detail-inline-diff-context';
import { enrichActivityListWithResolvedUsers } from '@/lib/activity/user-enrichment';
import {
  addMergeReviewComment,
  getStoredCurrentUserIdentity,
} from '@/lib/activity/review-comment-client';
import { getDateDiffInDays } from '@/lib/projects/milestone-model';
import { buildPmsMilestoneSummaries } from '@/lib/projects/pms-milestone-runtime';
import { buildMrDetailUpdateRequestBody } from '@/lib/merge-requests/mr-detail-update-request-body';
import { resolveMrSecurityResolutionFromResponse } from '@/lib/merge-requests/mr-security-resolution';
import {
  getTaskMilestoneStatus,
  getTaskMilestoneStatusLabel,
} from '@/lib/merge-requests/task-milestone-status';
import { canCurrentUserApproveAllMembers } from '@/lib/merge-requests/all-members-approval';
import { resolveApprovalScope } from '@/lib/merge-requests/approval-scope';
import { isPmsClosedColumn } from '@/lib/projects/pms-task-normalizer';
import {
  fetchPmsMilestoneProjectResource,
  resolvePmsMilestoneRouteContext,
} from '@/services/pms-milestone-detail-api';
import {
  resolveManualJobPlayId,
  shouldPromptPipelineVariableInput,
} from '@/lib/pipelines/manual-stage-rerun';
import { supportsPipelineActionsForCicdTool } from '@/lib/utils/cicd-tool';
import { resolvePipelineDetailRecord } from '@/lib/normalizers/pipeline';
import type {
  UpdateGitProjectsProjectIdMergeRequestsRequestBody,
} from '@gitsop/api-sdk';

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const normalizeMrStatusCode = (raw?: string | null) => {
  if (!raw) return 'O';
  const lower = raw.toLowerCase();
  if (lower === 'o' || lower === 'open' || lower === 'opened') return 'O';
  if (lower === 'm' || lower === 'merged') return 'M';
  if (lower === 'c' || lower === 'closed') return 'C';
  return raw;
};

const normalizeActivityToken = (value?: string | null) =>
  (value ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');

const resolveUserDisplayName = (userId?: string | null, userName?: string | null) => {
  const normalizedUserId = toText(userId)?.trim() ?? '';
  const normalizedUserName = toText(userName)?.trim() ?? '';

  if (!normalizedUserName) {
    return undefined;
  }

  if (normalizedUserId && normalizedUserName === normalizedUserId) {
    return undefined;
  }

  return normalizedUserName;
};

const normalizeProjectLabel = (project: PmsProjectItem) => {
  const pmsName = project.pmsName?.trim();
  const pmsCode = project.pmsCode?.trim();

  if (pmsName && pmsCode && pmsName !== pmsCode) {
    return `${pmsName} (${pmsCode})`;
  }

  return pmsName || pmsCode || `PMS-${project.pmsId}`;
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

const buildTaskMilestoneDetail = (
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

const toSortedTaskProjectOptions = (taskProjectOptions: MRCreateTaskProjectOption[]) => taskProjectOptions
  .sort((left, right) => left.label.localeCompare(right.label, 'ko'));

const toSortedTaskOptions = (taskOptions: MRCreateTaskOption[]) => taskOptions
  .sort((left, right) => {
    const projectCompare = left.projectLabel.localeCompare(right.projectLabel, 'ko');
    if (projectCompare !== 0) {
      return projectCompare;
    }
    return left.label.localeCompare(right.label, 'ko');
  });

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
            ? buildTaskMilestoneDetail(matchedMilestone, taskItems, columns)
            : undefined,
        };
      });
    }),
  );

  return toSortedTaskOptions(projectTaskEntries.flat());
};

const GLOBAL_REVIEWER_TOKENS = new Set(['all', '@all', '*']);
const NO_SUBGROUP_CODE = new Set(['', '-', '_']);
const RINO_SEC_PLUGIN_KEYS = [RINO_SEC_PLUGIN_KEY];
const BXM_CHECK_PLUGIN_KEYS = ['bxmCheck'];
const AI_ASSISTANT_PLUGIN_KEYS = ['aiAssistants'];

const isGlobalReviewerToken = (value?: string | null) => {
  if (!value) {
    return false;
  }
  return GLOBAL_REVIEWER_TOKENS.has(value.trim().toLowerCase());
};

const isRejectedApproveStatus = (value?: string | null) => {
  const normalized = value?.trim().toUpperCase();
  return normalized === 'R1' || normalized === 'R2' || normalized === 'R3';
};

type ReviewerDetail = {
  userId?: string | null;
  userNm?: string | null;
  deptNm?: string | null;
  positionNm?: string | null;
};

type ApiMRCommit = {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
  author_name?: string;
  committer_name?: string;
  committed_date?: string;
  created_at?: string;
};

type ApiMRDiffItem = {
  old_path?: string;
  new_path?: string;
  new_file?: string;
  renamed_file?: string;
  deleted_file?: string;
  diff?: string;
  inlineComments?: Array<{
    id?: number | string;
    parentId?: number;
    reviewText?: {
      type?: string;
      comment?: string;
      position?: {
        oldLine?: number | null;
        newLine?: number | null;
      };
    };
    userId?: string;
    userNm?: string;
    userProfiles?: string;
    createAt?: string;
  }>;
};

type ApiMRDiffRef = {
  base_sha?: string;
  start_sha?: string;
  head_sha?: string;
};

type MRApproverUser = {
  userId: string;
  userNm: string;
  reviewId?: string;
  status: boolean;
};

type MRApproverState = {
  type: string;
  process: {
    total: number;
    processing: number;
  };
  mrApproveUsers: MRApproverUser[];
};

type RawApproverInfo = {
  type?: string;
  process?: {
    total?: number;
    processing?: number;
  } | string;
  mrApproveUsers?: Array<{
    userId?: string;
    userNm?: string;
    reviewId?: string;
    status?: boolean | string;
  }>;
};

type RawRecord = Record<string, unknown>;

const PMS_ISSUE_ID_FIELDS = ['issuId', 'issueId', 'taskId'] as const;
const PMS_ISSUE_LABEL_FIELDS = ['issuNm', 'issueName', 'issueTitle', 'taskName', 'taskTitle'] as const;
const PMS_ISSUE_STATUS_FIELDS = [
  'issuStatusNm',
  'issueStatusNm',
  'issueStatusLabel',
  'taskStatusNm',
  'taskStatusLabel',
  'statusLabel',
  'status',
] as const;
const PMS_MILESTONE_ID_FIELDS = ['milestoneId', 'milestone'] as const;

const readPmsInfoRecord = (source?: RawRecord | null) => toRecord(source?.pmsInfo);

const readPmsInfoTextField = (
  sources: Array<RawRecord | null | undefined>,
  fields: readonly string[],
) => {
  for (const source of sources) {
    const pmsInfo = readPmsInfoRecord(source);
    if (!pmsInfo) {
      continue;
    }

    for (const field of fields) {
      const value = toText(pmsInfo[field]);
      if (value) {
        return value;
      }
    }
  }

  return undefined;
};

const readPmsInfoFromSource = (source?: RawRecord | null) => {
  const pmsInfo = readPmsInfoRecord(source);
  if (!pmsInfo) {
    return undefined;
  }

  return buildMergeRequestPmsInfo({
    issuId: toText(pmsInfo.issuId ?? pmsInfo.issueId) ?? undefined,
    milestone: toText(pmsInfo.milestone) ?? undefined,
    pmsId: toPositiveInteger(pmsInfo.pmsId),
    pmsCode: toText(pmsInfo.pmsCode) ?? undefined,
    taskId: toPositiveInteger(pmsInfo.taskId),
    milestoneId: toPositiveInteger(pmsInfo.milestoneId ?? pmsInfo.milestone),
  });
};

const resolvePmsInfo = (
  sources: Array<RawRecord | null | undefined>,
  fallback?: MergeRequestDetailData['mr']['pmsInfo'],
) => {
  let next = { ...(fallback ?? {}) };
  let hasPmsInfo = false;

  sources.forEach((source) => {
    const pmsInfo = readPmsInfoFromSource(source);
    if (!pmsInfo) {
      return;
    }

    hasPmsInfo = true;
    next = mergeMergeRequestPmsInfo(next, pmsInfo);
  });

  if (!hasPmsInfo) {
    return fallback;
  }

  const { pmsId, taskId, milestoneId } = resolveMergeRequestPmsLinkContext(next);
  return next.issuId || next.milestone || pmsId || taskId || milestoneId ? next : undefined;
};

const resolveLinkedTicketSummary = (
  sources: Array<RawRecord | null | undefined>,
  fallback?: MergeRequestLinkedTicketSummary,
) => {
  const hasPmsInfoSource = sources.some((source) => Boolean(readPmsInfoRecord(source)));
  const id = readPmsInfoTextField(sources, PMS_ISSUE_ID_FIELDS) ?? fallback?.id;
  if (!id) {
    return hasPmsInfoSource ? undefined : fallback;
  }

  const label = readPmsInfoTextField(sources, PMS_ISSUE_LABEL_FIELDS) ?? fallback?.label;
  const statusLabel = readPmsInfoTextField(sources, PMS_ISSUE_STATUS_FIELDS) ?? fallback?.statusLabel;

  return {
    id,
    ...(label ? { label } : {}),
    ...(statusLabel ? { statusLabel } : {}),
  };
};

const resolveLinkedMilestoneId = (sources: Array<RawRecord | null | undefined>) => {
  const milestoneIdValue = readPmsInfoTextField(sources, PMS_MILESTONE_ID_FIELDS);
  const milestoneId = toPositiveInteger(milestoneIdValue);
  return milestoneId ? String(milestoneId) : undefined;
};

const buildLinkedMilestoneSummary = async (
  milestoneIdValue?: string,
  pmsIdValue?: number,
): Promise<MergeRequestLinkedMilestoneSummary | undefined> => {
  const milestoneId = toPositiveInteger(milestoneIdValue);
  if (!milestoneId) {
    return undefined;
  }

  const routeContext = await resolvePmsMilestoneRouteContext({
    routeMilestoneId: String(milestoneId),
    pmsId: pmsIdValue,
  });
  if (!routeContext) {
    return undefined;
  }

  const resource = await fetchPmsMilestoneProjectResource(routeContext.pmsId);
  const summary = buildPmsMilestoneSummaries(resource).find((item) => item.milestone.id === String(milestoneId));
  if (!summary) {
    return undefined;
  }

  const overdueDays = summary.progressPercent < 100
    ? Math.max(getDateDiffInDays(summary.milestone.endDate, new Date()), 0)
    : 0;

  return {
    id: summary.milestone.id,
    name: summary.milestone.name,
    status: getTaskMilestoneStatus({
      progressPercent: summary.progressPercent,
      endDate: summary.milestone.endDate,
    }) as MergeRequestMilestoneStatus,
    progressPercent: summary.progressPercent,
    startDate: summary.milestone.startDate,
    endDate: summary.milestone.endDate,
    ...(overdueDays > 0 ? { overdueDays } : {}),
  };
};

const buildLinkedTicketSummary = async (
  pmsInfo?: MergeRequestPmsInfo,
  fallback?: MergeRequestLinkedTicketSummary,
): Promise<MergeRequestLinkedTicketSummary | undefined> => {
  const { pmsId, taskId } = resolveMergeRequestPmsLinkContext(pmsInfo);
  if (!pmsId || !taskId) {
    return fallback;
  }

  const task = await fetchPmsProjectTaskDetail(pmsId, taskId);
  const label = resolveLinkedTicketSummaryLabel({
    fallbackLabel: fallback?.label,
    issueId: pmsInfo?.issuId,
    taskTitle: task.title,
    taskId,
  });
  const statusLabel = task.statusColumnName ?? fallback?.statusLabel;

  return {
    id: String(taskId),
    label,
    ...(statusLabel ? { statusLabel } : {}),
  };
};

const DELETE_SOURCE_BRANCH_FIELDS = [
  'deleteSourceBranchAfterMerge',
  'deleteSourceBranch',
  'removeSourceBranch',
  'shouldRemoveSourceBranch',
  'deleteBranchAfterMerge',
  'delYn',
  'delete_source_branch_after_merge',
  'delete_source_branch',
  'remove_source_branch',
] as const;

const SQUASH_FIELDS = [
  'squashCommits',
  'squash',
  'squashOnMerge',
  'shouldSquash',
  'squashYn',
  'mrSquashYn',
  'squash_commits',
  'squash_on_merge',
] as const;

const HAS_CONFLICT_FIELDS = [
  'hasConflicts',
  'has_conflicts',
] as const;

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

const readBooleanField = (
  sources: Array<RawRecord | null | undefined>,
  fields: readonly string[],
): boolean | undefined => {
  for (const source of sources) {
    if (!source) continue;
    for (const field of fields) {
      const parsed = parseBooleanLike(source[field]);
      if (typeof parsed === 'boolean') {
        return parsed;
      }
    }
  }
  return undefined;
};

const resolveMergeOptions = (
  sources: Array<RawRecord | null | undefined>,
  fallback?: MergeRequestMergeOptions,
): MergeRequestMergeOptions => ({
  deleteSourceBranchAfterMerge:
    readBooleanField(sources, DELETE_SOURCE_BRANCH_FIELDS)
    ?? fallback?.deleteSourceBranchAfterMerge
    ?? false,
  squashCommits:
    readBooleanField(sources, SQUASH_FIELDS)
    ?? fallback?.squashCommits
    ?? false,
});

const hasMergeOptionField = (sources: Array<RawRecord | null | undefined>) =>
  typeof readBooleanField(sources, DELETE_SOURCE_BRANCH_FIELDS) === 'boolean'
  || typeof readBooleanField(sources, SQUASH_FIELDS) === 'boolean';

const readHasConflicts = (sources: Array<RawRecord | null | undefined>) =>
  readBooleanField(sources, HAS_CONFLICT_FIELDS);

const normalizeMergeStatus = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return normalized || undefined;
};

const readMergeStatus = (sources: Array<RawRecord | null | undefined>) => {
  for (const source of sources) {
    if (!source) {
      continue;
    }
    const resolved = normalizeMergeStatus(source.mergeStatus ?? source.merge_status);
    if (resolved) {
      return resolved;
    }
  }
  return undefined;
};

const readPluginSettingsFromSource = (
  source?: RawRecord | null,
): Record<string, boolean> | undefined => {
  const pluginsInfo = source?.pluginsInfo;
  if (!pluginsInfo || typeof pluginsInfo !== 'object' || Array.isArray(pluginsInfo)) {
    return undefined;
  }

  const parsedEntries: Array<[string, boolean]> = [];
  Object.entries(pluginsInfo as Record<string, unknown>).forEach(([rawPluginKey, rawEnabledValue]) => {
    const key = rawPluginKey.trim();
    const enabled =
      parseBooleanLike(rawEnabledValue)
      ?? (
        rawEnabledValue && typeof rawEnabledValue === 'object' && !Array.isArray(rawEnabledValue)
          ? parseBooleanLike((rawEnabledValue as RawRecord).use)
          : undefined
      );
    if (!key || typeof enabled !== 'boolean') {
      return;
    }
    parsedEntries.push([key, enabled]);
  });

  if (parsedEntries.length === 0) {
    return {};
  }

  return Object.fromEntries(parsedEntries) as Record<string, boolean>;
};

const EMPTY_TEST_APPROVE_STATUS: MergeRequestTestApproveStatus = {
  ecams: false,
  rinoSec: false,
  itbpi: false,
};

const readTestApproveStatusFromSource = (
  source?: RawRecord | null,
): Partial<MergeRequestTestApproveStatus> | undefined => {
  const pluginsInfo = toRecord(source?.pluginsInfo);
  const testApprove = toRecord(pluginsInfo?.testApprove);
  const status = toRecord(testApprove?.status);
  if (!status) {
    return undefined;
  }

  const ecams = parseBooleanLike(status.ecams);
  const rinoSec = parseBooleanLike(status.rinoSec);
  const itbpi = parseBooleanLike(status.itbpi);

  const next: Partial<MergeRequestTestApproveStatus> = {};
  if (typeof ecams === 'boolean') {
    next.ecams = ecams;
  }
  if (typeof rinoSec === 'boolean') {
    next.rinoSec = rinoSec;
  }
  if (typeof itbpi === 'boolean') {
    next.itbpi = itbpi;
  }

  return Object.keys(next).length > 0 ? next : undefined;
};

const resolveTestApproveStatus = (
  sources: Array<RawRecord | null | undefined>,
  fallback: MergeRequestTestApproveStatus = EMPTY_TEST_APPROVE_STATUS,
) => {
  const next = { ...fallback };

  sources.forEach((source) => {
    const status = readTestApproveStatusFromSource(source);
    if (!status) {
      return;
    }
    if (typeof status.ecams === 'boolean') {
      next.ecams = status.ecams;
    }
    if (typeof status.rinoSec === 'boolean') {
      next.rinoSec = status.rinoSec;
    }
    if (typeof status.itbpi === 'boolean') {
      next.itbpi = status.itbpi;
    }
  });

  return next;
};

const resolvePluginSettings = (
  sources: Array<RawRecord | null | undefined>,
  fallback: Record<string, boolean> = {},
) => {
  const mergedSettings: Record<string, boolean> = { ...fallback };
  let hasPluginSource = false;

  sources.forEach((source) => {
    const pluginSettings = readPluginSettingsFromSource(source);
    if (!pluginSettings) {
      return;
    }
    hasPluginSource = true;
    Object.entries(pluginSettings).forEach(([pluginKey, enabled]) => {
      mergedSettings[pluginKey] = enabled;
    });
  });

  if (!hasPluginSource) {
    return fallback;
  }
  return mergedSettings;
};

const toEnabledPluginKeys = (pluginSettings: Record<string, boolean>) =>
  Object.entries(pluginSettings)
    .filter(([, enabled]) => enabled)
    .map(([pluginKey]) => pluginKey);
const updatePluginState = (
  sources: Array<RawRecord | null | undefined>,
  fallbackSettings: Record<string, boolean>,
) => {
  const pluginSettings = resolvePluginSettings(sources, fallbackSettings);
  return {
    pluginSettings,
    pluginKeys: toEnabledPluginKeys(pluginSettings),
  };
};

type PluginPayloadContext = {
  pluginSettings: Record<string, boolean>;
  sourceBranch: string;
  projectId: number;
  projectName: string;
  mainCode?: string;
  subCode?: string;
  repoCode?: string;
  mrInfoSeq?: string;
};

const buildProjectPath = (mainCode?: string, subCode?: string, repoCode?: string) => {
  const resolvedMainCode = toText(mainCode) ?? '';
  const resolvedSubCode = toText(subCode) ?? '';
  const resolvedRepoCode = toText(repoCode) ?? '';

  const pathSegments = [resolvedMainCode];
  if (!NO_SUBGROUP_CODE.has(resolvedSubCode.toLowerCase())) {
    pathSegments.push(resolvedSubCode);
  }
  pathSegments.push(resolvedRepoCode);

  return pathSegments.filter(Boolean).join('/');
};

const toDateTag = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

const isEnabledByAnyKey = (enabledSet: Set<string>, keys: string[]) =>
  keys.some((key) => enabledSet.has(key));

const toPmsInfo = (
  pmsInfo?: MergeRequestPmsInfo,
  issueId?: string,
  milestoneId?: string,
) => buildMergeRequestPmsInfo({
  ...pmsInfo,
  ...(issueId ? { issuId: issueId } : {}),
  ...(milestoneId ? { milestone: milestoneId } : {}),
});
const toPluginsInfo = ({
  pluginSettings,
  sourceBranch,
  projectId,
  projectName,
  mainCode,
  subCode,
  repoCode,
  mrInfoSeq,
}: PluginPayloadContext) => {
  const enabled = new Set(
    Object.entries(pluginSettings)
      .filter(([, enabledValue]) => enabledValue)
      .map(([pluginKey]) => pluginKey.trim()),
  );
  const projectPath =
    buildProjectPath(mainCode, subCode, repoCode)
    || (toText(projectName) ?? '');
  const projectNamespace =
    toText(mainCode)
    ?? projectPath.split('/').filter(Boolean)[0]
    ?? '';
  const dateTag = toDateTag();
  const deployCode = mrInfoSeq ?? '';
  const mrId = mrInfoSeq ?? '';

  return {
    common: {
      projectId: String(projectId),
    },
    rinoSec: {
      use: isEnabledByAnyKey(enabled, RINO_SEC_PLUGIN_KEYS),
      data: {
        branch: sourceBranch,
        projectId: String(projectId),
        projectPath,
        projectName,
        projectNamespace,
        imageTag: dateTag,
        deployCode,
      },
    },
    bxmCheck: {
      use: isEnabledByAnyKey(enabled, BXM_CHECK_PLUGIN_KEYS),
      data: {
        mrId,
        branch: sourceBranch,
      },
    },
    aiAssistants: {
      use: isEnabledByAnyKey(enabled, AI_ASSISTANT_PLUGIN_KEYS),
      data: {
        mrId,
        projectPath,
      },
    },
  };
};

const pushNormalizedIdentity = (target: string[], value: unknown) => {
  const normalized = toText(value)?.trim();
  if (!normalized) {
    return;
  }
  if (target.some((candidate) => candidate.toLowerCase() === normalized.toLowerCase())) {
    return;
  }
  target.push(normalized);
};

const collectRequesterCandidateIds = (mrInfo?: {
  mrRequesterId?: unknown;
  requester?: unknown;
} | null) => {
  const requester =
    mrInfo?.requester && typeof mrInfo.requester === 'object' && !Array.isArray(mrInfo.requester)
      ? (mrInfo.requester as RawRecord)
      : undefined;
  const requesterCandidateIds: string[] = [];
  pushNormalizedIdentity(requesterCandidateIds, mrInfo?.mrRequesterId);
  pushNormalizedIdentity(requesterCandidateIds, requester?.userId);
  pushNormalizedIdentity(requesterCandidateIds, requester?.id);
  pushNormalizedIdentity(requesterCandidateIds, requester?.username);
  return requesterCandidateIds;
};

const findProjectRoleCode = (
  members: ProjectMemberItem[],
  candidateIds: string[],
) => members.find((member) => hasIdentity(candidateIds, member.userId))?.userRoleCode;

const normalizeReviewerUserKey = (userId?: string | null) => userId?.trim().toLowerCase() ?? '';

const resolveReviewerAvatarUrl = (
  avatarUrlByUserId: Map<string, string>,
  userId?: string | null,
) => {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) {
    return undefined;
  }

  return (
    avatarUrlByUserId.get(normalizedUserId)
    ?? avatarUrlByUserId.get(normalizeReviewerUserKey(normalizedUserId))
  );
};

const setReviewerAvatarUrl = (
  avatarUrlByUserId: Map<string, string>,
  userId?: string | null,
  avatarUrl?: string,
) => {
  const normalizedUserId = userId?.trim();
  const normalizedAvatarUrl = avatarUrl?.trim();
  if (!normalizedUserId || !normalizedAvatarUrl) {
    return;
  }

  avatarUrlByUserId.set(normalizedUserId, normalizedAvatarUrl);
  avatarUrlByUserId.set(normalizeReviewerUserKey(normalizedUserId), normalizedAvatarUrl);
};

const buildReviewerCandidates = (
  members: ProjectMemberItem[],
  avatarUrlByUserId: Map<string, string> = new Map<string, string>(),
) => {
  const seen = new Set<string>();

  return members
    .filter((member) => {
      if (!member.userId || seen.has(member.userId)) {
        return false;
      }

      seen.add(member.userId);
      return true;
    })
    .map((member) => {
      const avatarUrl = resolveReviewerAvatarUrl(avatarUrlByUserId, member.userId);

      return {
        id: member.userId,
        name: member.userNm || member.userId,
        username: member.userId,
        ...(avatarUrl ? { avatarUrl } : {}),
        userRoleCode: member.userRoleCode,
      };
    });
};

const resolveApprovalPermission = (input: {
  approverUsers: Array<{ userId?: string | null }>;
  currentUser: CurrentUserIdentity | null;
  reviewerIds?: string | null;
  mrStatus?: string | null;
}) => {
  const approvalScope = resolveApprovalScope({
    approverUserIds: input.approverUsers.map((user) => user.userId ?? ''),
  });
  const normalizedMrStatus = normalizeMrStatusCode(input.mrStatus);
  const isOpen = normalizedMrStatus === 'O';

  if (!isOpen) {
    return {
      approvalScope,
      canCurrentUserApprove: false,
    };
  }

  if (approvalScope === 'assignedApprovers') {
    return {
      approvalScope,
      canCurrentUserApprove:
        Boolean(input.currentUser?.candidateIds.length)
        && input.approverUsers.some((user) => hasIdentity(input.currentUser?.candidateIds ?? [], user.userId)),
    };
  }

  return {
    approvalScope,
    canCurrentUserApprove:
      Boolean(input.currentUser?.candidateIds.length)
      && canCurrentUserApproveAllMembers({
        reviewerIds: input.reviewerIds,
        currentUserCandidateIds: input.currentUser?.candidateIds ?? [],
      }),
  };
};

const resolveCanCurrentUserMerge = (
  currentUser: CurrentUserIdentity | null,
  mrInfo?: {
    mrRequesterId?: unknown;
    requester?: unknown;
  } | null,
) => {
  if (!currentUser || currentUser.candidateIds.length === 0 || !mrInfo) {
    return false;
  }
  return true;
};

const collectRejectedApprovalEntries = (
  threads: MergeRequestDetailData['ui']['threads'],
  approverUserIds: string[],
): MergeRequestRejectedApprovalEntry[] => {
  const entries = threads.flatMap((thread) => {
    const latestReview = thread.reviews[thread.reviews.length - 1];
    if (!latestReview) {
      return [];
    }

    const eventCode = normalizeActivityToken(latestReview.reviewText?.type);
    const comment = normalizeActivityToken(latestReview.reviewText?.comment);
    const isReviewerEvent =
      approverUserIds.length === 0
      || approverUserIds.some((approverUserId) => hasIdentity([latestReview.userId], approverUserId));

    const isRejectedApprovalEvent =
      eventCode.includes('APPROVAL_REJECT')
      || eventCode.includes('REJECT')
      || (eventCode === 'MR_CLOSED' && isReviewerEvent && (comment.includes('REJECT') || comment.includes('반려'.toUpperCase())));

    if (!isRejectedApprovalEvent) {
      return [];
    }

    return [{
      userId: latestReview.userId,
      userNm: latestReview.userNm || latestReview.userId,
      threadId: thread.id,
      reviewId: latestReview.id,
      createdAt: latestReview.createAt,
    }];
  });

  const uniqueEntries = new Map<string, MergeRequestRejectedApprovalEntry>();
  entries.forEach((entry) => {
    uniqueEntries.set(`${entry.threadId}:${entry.reviewId}`, entry);
  });

  return [...uniqueEntries.values()].sort((left, right) => {
    const leftTime = Date.parse(left.createdAt ?? '');
    const rightTime = Date.parse(right.createdAt ?? '');
    if (Number.isFinite(leftTime) && Number.isFinite(rightTime) && leftTime !== rightTime) {
      return rightTime - leftTime;
    }
    return right.reviewId - left.reviewId;
  });
};

const loadLatestSecurityPipelineStatus = async (
  client: ReturnType<typeof getApiClient>,
  projectId: number,
): Promise<ActivitySecurityPipelineInfo | undefined> => {
  const securityResponse = await client.request<{
    result?: {
      pipeline?: Array<{
        builds?: Array<{
          id?: string;
          result?: string;
          inProgress?: boolean;
        }>;
      }>;
    };
  }>({
    method: 'GET',
    url: `/mngt/sec/pipeline/${projectId}`,
  });
  const pipelines = securityResponse.data?.result?.pipeline ?? [];
  const builds = pipelines.flatMap((pipeline) => pipeline.builds ?? []);
  const latestBuild = [...builds].sort(
    (a, b) => Number(b.id ?? 0) - Number(a.id ?? 0),
  )[0];
  if (!latestBuild) {
    return undefined;
  }

  return {
    buildId: toText(latestBuild.id) ?? undefined,
    status: latestBuild.inProgress ? 'running' : toText(latestBuild.result) ?? undefined,
  };
};

const toDetailCommitItem = (
  commit: ApiMRCommit,
  index: number,
): NonNullable<MergeRequestDetailData['ui']['commits']>[number] => {
  const resolvedId = commit.id ?? commit.short_id ?? `commit-${index + 1}`;
  return {
    id: resolvedId,
    title: commit.title ?? commit.message ?? resolvedId,
    authorName: commit.author_name ?? commit.committer_name ?? 'Unknown',
    committedAt: commit.committed_date ?? commit.created_at ?? '',
  };
};

const resolveLatestCommitSha = (commits?: ApiMRCommit[]) => {
  const latestCommitSha = toText(commits?.[0]?.id)?.trim();
  return latestCommitSha || undefined;
};

const parseUnifiedDiff = (rawDiff?: string) => {
  const diffText = (rawDiff ?? '').replace(/\r\n/g, '\n');
  const lines = diffText.split('\n');
  const oldLines: string[] = [];
  const newLines: string[] = [];
  let additions = 0;
  let deletions = 0;
  let inHunk = false;

  lines.forEach((line) => {
    if (line.startsWith('@@')) {
      inHunk = true;
      return;
    }

    if (!inHunk) {
      return;
    }

    if (line.startsWith('\\')) {
      return;
    }

    const marker = line.charAt(0);
    const content = line.slice(1);
    if (marker === '+') {
      additions += 1;
      newLines.push(content);
      return;
    }
    if (marker === '-') {
      deletions += 1;
      oldLines.push(content);
      return;
    }
    if (marker === ' ') {
      oldLines.push(content);
      newLines.push(content);
    }
  });

  if (!inHunk) {
    return {
      oldCode: '',
      newCode: diffText,
      additions: 0,
      deletions: 0,
    };
  }

  return {
    oldCode: oldLines.join('\n'),
    newCode: newLines.join('\n'),
    additions,
    deletions,
  };
};

const toDiffRefs = (raw?: ApiMRDiffRef) => {
  const baseSha = toText(raw?.base_sha);
  const startSha = toText(raw?.start_sha);
  const headSha = toText(raw?.head_sha);
  if (!baseSha || !startSha || !headSha) {
    return undefined;
  }
  return { baseSha, startSha, headSha };
};

const resolveBranchHeadSha = (
  branches: Array<RawRecord | null | undefined>,
  branchName?: string,
) => {
  const normalizedBranchName = toText(branchName)?.trim();
  if (!normalizedBranchName) {
    return undefined;
  }

  for (const branch of branches) {
    if (!branch) {
      continue;
    }

    const currentBranchName = toText(branch.name)?.trim();
    if (currentBranchName !== normalizedBranchName) {
      continue;
    }

    const commit = toRecord(branch.commit);
    return toText(commit?.id)?.trim() ?? toText(commit?.short_id)?.trim() ?? undefined;
  }

  return undefined;
};

const mapDiffPreviews = (diffItems: ApiMRDiffItem[], diffRef?: ApiMRDiffRef) => {
  let additions = 0;
  let deletions = 0;
  const usedIds = new Set<string>();
  const diffRefs = toDiffRefs(diffRef);

  const previews = diffItems.map((item, index) => {
    const filename = item.new_path ?? item.old_path ?? `file-${index + 1}`;
    const parsed = parseUnifiedDiff(item.diff);
    additions += parsed.additions;
    deletions += parsed.deletions;

    const idBase = (item.new_path ?? item.old_path ?? `diff-${index + 1}`).replace(/\s+/g, '-');
    const resolvedId = usedIds.has(idBase) ? `${idBase}-${index + 1}` : idBase;
    usedIds.add(resolvedId);

    const comments = (item.inlineComments ?? []).map((comment, commentIndex) => ({
      id: String(comment.id ?? `${resolvedId}-comment-${commentIndex + 1}`),
      threadId: typeof comment.parentId === 'number' && comment.parentId > 0
        ? comment.parentId
        : Number(comment.id ?? 0) || undefined,
      parentId: comment.parentId,
      reviewId: typeof comment.id === 'number' ? comment.id : undefined,
      reviewType: comment.reviewText?.type,
      authorName: comment.userNm ?? 'Unknown',
      authorUserId: comment.userId,
      authorAvatarUrl: comment.userProfiles,
      createdAt: comment.createAt ?? '',
      text: comment.reviewText?.comment ?? '',
      line: typeof comment.reviewText?.position?.newLine === 'number'
        ? { side: 'new' as const, lineNumber: comment.reviewText.position.newLine }
        : typeof comment.reviewText?.position?.oldLine === 'number'
          ? { side: 'old' as const, lineNumber: comment.reviewText.position.oldLine }
          : undefined,
    }));

    return {
      id: resolvedId,
      filename,
      oldCode: parsed.oldCode,
      newCode: parsed.newCode,
      oldPath: item.old_path ?? filename,
      newPath: item.new_path ?? filename,
      diffRefs,
      comments,
    };
  });

  return {
    previews,
    additions,
    deletions,
  };
};

const parseApproverProcess = (raw?: RawApproverInfo['process'] | null) => {
  if (!raw) {
    return { total: 0, processing: 0 };
  }

  if (typeof raw === 'string') {
    const matched = raw.match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
    if (!matched) {
      return { total: 0, processing: 0 };
    }
    return {
      processing: Number(matched[1]),
      total: Number(matched[2]),
    };
  }

  return {
    total: raw.total ?? 0,
    processing: raw.processing ?? 0,
  };
};

const parseApproverStatus = (value?: boolean | string | null) => {
  if (typeof value === 'boolean') {
    return value;
  }
  const normalized = String(value ?? '').trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return normalized === 'true' || normalized === 'y' || normalized === '1';
};

const normalizeApproverState = (raw?: RawApproverInfo | null): MRApproverState => ({
  type: raw?.type ?? 'target',
  process: parseApproverProcess(raw?.process),
  mrApproveUsers: (raw?.mrApproveUsers ?? []).map((user) => ({
    userId: user.userId ?? '',
    userNm: user.userNm ?? '',
    reviewId: user.reviewId,
    status: parseApproverStatus(user.status),
  })),
});

const getApproverState = async (
  client: ReturnType<typeof getApiClient>,
  requestId: number,
): Promise<MRApproverState> => {
  const response = await getGitMergeRequestsRequestIdApprover(client, {
    pathParams: { requestId },
  });
  const result = response?.result as {
    mrApproveInfoVo?: RawApproverInfo;
    approverInfo?: RawApproverInfo;
  } | undefined;
  return normalizeApproverState(result?.mrApproveInfoVo ?? result?.approverInfo);
};

const normalizeApproverIds = (approverIds: string[]) => (
  Array.from(new Set(approverIds.map((value) => value.trim()).filter(Boolean)))
);

const createEmptyDetailData = (payload: MRDetailLoadPayload): MergeRequestDetailData => ({
  mr: {
    mrInfoSeq: payload.mrInfoSeq ?? payload.requestId,
    mergeRequestIid: toText(payload.mergeRequestIid) ?? '',
    envGrpNm: '',
    prjId: payload.projectId && payload.projectId > 0 ? String(payload.projectId) : '',
    prjNm: '',
    sourceBranchNm: '',
    targetBranchNm: '',
    mrTitle: '',
    mrDesc: '',
    mrRequesterId: '',
    mrRequesterNm: null,
    mrStatus: 'O',
    requestDttm: '',
    approveStatus: '',
    reviewerNm: null,
    reviewerDttm: undefined,
    rebase: false,
    rebaseInProgress: false,
    mergeStatus: undefined,
    mergeError: undefined,
    hasConflicts: false,
    requester: undefined,
  },
  reviews: [],
  ui: {
    mergeOptions: {
      deleteSourceBranchAfterMerge: false,
      squashCommits: false,
    },
    pipelineStatus: undefined,
    pipelineQuerySha: undefined,
    sourceBranchHeadSha: undefined,
    targetBranchHeadSha: undefined,
    updatedAt: undefined,
    labels: [],
    commits: [],
    diffPreviews: [],
    pluginKeys: [],
    pluginSettings: {},
    testApproveStatus: EMPTY_TEST_APPROVE_STATUS,
    stats: {
      commits: 0,
      filesChanged: 0,
      additions: 0,
      deletions: 0,
    },
    approvalSummary: {
      required: 0,
      approved: 0,
      processing: 0,
    },
    approverInfo: undefined,
    canCurrentUserApprove: false,
    canCurrentUserMerge: false,
    hasCurrentUserApproved: false,
    currentUserCandidateIds: [],
    currentUserProjectRoleCode: undefined,
    requesterProjectRoleCode: undefined,
    approvalScope: 'allMembers',
    rejectedApprovalEntries: [],
    reviewers: [],
    assignees: [],
    managers: [],
    threads: [],
    securitySummary: undefined,
    inlineDiffContextByThreadId: {},
    linkedTicketSummary: undefined,
    linkedMilestoneSummary: undefined,
  },
});

const assertClientRuntime = () => {
  if (typeof window === 'undefined') {
    throw new Error('MR detail actions must run on the client runtime.');
  }
};

const getClientApiClient = () => {
  assertClientRuntime();
  return getApiClient();
};

export const createMRDetailPageActions = (
  options?: {
    getCurrentUserIdentity?: () => CurrentUserIdentity | null;
  },
): MergeRequestDetailActions => {
  let currentLoadPayload: MRDetailLoadPayload | null = null;
  let latestApprovedProjects: PmsProjectItem[] = [];
  const latestTaskOptionByValue = new Map<string, MRCreateTaskOption>();
  let latestPipelineProjectId: number | undefined;
  let latestGitlabRunnerId: number | undefined;
  let latestCicdToolName: string | undefined;
  const latestPipelineActionMetaByIid = new Map<string, {
    requiresVariableInput: boolean;
    manualJobId?: number;
  }>();
  const getCurrentUserIdentity = () =>
    options?.getCurrentUserIdentity?.() ?? getStoredCurrentUserIdentity();
  const resolveCurrentUserId = () =>
    toText(getCurrentUserIdentity()?.userId)?.trim() ?? '';
  const resolvePipelineProjectId = () => {
    if (latestPipelineProjectId && latestPipelineProjectId > 0) {
      return latestPipelineProjectId;
    }

    const routeProjectId = currentLoadPayload?.projectId;
    if (routeProjectId && routeProjectId > 0) {
      return routeProjectId;
    }

    throw new Error('Invalid projectId');
  };
  const resolveGitlabRunnerId = () => {
    if (latestGitlabRunnerId && latestGitlabRunnerId > 0) {
      return latestGitlabRunnerId;
    }

    const projectId = resolvePipelineProjectId();
    return projectId;
  };
  const toVariableEntries = (variables?: Record<string, string>) => {
    return Object.entries(variables ?? {}).map(([key, value]) => ({ key, value }));
  };
  const loadPipelineActionMeta = async (projectId: number, pipelineIid: string) => {
    const cached = latestPipelineActionMetaByIid.get(pipelineIid);
    if (cached) {
      return cached;
    }

    const detailResponse = await getClientApiClient().request<{
      result?: { detail?: Record<string, unknown> };
    }>({
      method: 'GET',
      url: `/gitlabrunner/build/pipeline/${projectId}/${encodeURIComponent(pipelineIid)}`,
    });

    const detail = toRecord(detailResponse.data?.result?.detail);
    const nextMeta = {
      requiresVariableInput: shouldPromptPipelineVariableInput(detail),
      manualJobId: resolveManualJobPlayId(detail),
    };
    latestPipelineActionMetaByIid.set(pipelineIid, nextMeta);
    return nextMeta;
  };

  const ensureCurrentUserReviewer = async (
    client: ReturnType<typeof getApiClient>,
    requestId: number,
    errorMessage = 'Only reviewers can approve or reject.',
  ): Promise<CurrentUserIdentity> => {
    const currentUser = getCurrentUserIdentity();
    if (!currentUser?.userId) {
      throw new Error('Current user is not available');
    }

    const detailResponse = await getGitMergeRequestsRequestId(client, {
      pathParams: { requestId },
    });
    const mrInfo = detailResponse?.result?.mrInfo;
    const approverState = await getApproverState(client, requestId).catch(() => normalizeApproverState());
    const hasAssignedApprovers = approverState.mrApproveUsers.length > 0;
    const reviewerIds = toText((mrInfo as RawRecord | undefined)?.reviewerIds);
    const canApprove = hasAssignedApprovers
      ? approverState.mrApproveUsers.some((user) => hasIdentity(currentUser.candidateIds, user.userId))
      : canCurrentUserApproveAllMembers({
          reviewerIds,
          currentUserCandidateIds: currentUser.candidateIds,
        });

    if (!canApprove) {
      throw new Error(errorMessage);
    }
    return currentUser;
  };

  const updateCurrentUserApprovalStatus = async (nextStatus: boolean) => {
    // 승인/반려 로직 핵심 규칙(중요):
    // - approver.mrApproveUsers가 승인자/이력의 단일 소스다.
    // - /git/merge/requests/{requestId}/approver POST는 array merge가 아니라 "전체 리스트 덮어쓰기"다.
    // - 따라서 항상 최신 approver GET -> 현재 사용자 상태만 반영 -> 전체 mrApproveUsers POST 순서를 지킨다.
    // - 현재 사용자 항목이 없으면 append, 있으면 status만 갱신하며 다른 사용자 항목은 절대 삭제하지 않는다.
    const requestId = currentLoadPayload?.requestId;
    if (!requestId || requestId <= 0) {
      throw new Error('Invalid requestId');
    }

    const client = getClientApiClient();
    const currentUser = await ensureCurrentUserReviewer(client, requestId);

    const approverState = await getApproverState(client, requestId);
    const existingUsers = approverState.mrApproveUsers;
    const existingCurrentUser = existingUsers.find((user) =>
      hasIdentity(currentUser.candidateIds, user.userId),
    );
    const reviewIdFallback =
      existingCurrentUser?.reviewId
      ?? existingUsers.find((user) => Boolean(user.reviewId))?.reviewId;

    const mergedApproverUsers: MRApproverUser[] = existingCurrentUser
      ? existingUsers.map((user) =>
          hasIdentity(currentUser.candidateIds, user.userId)
            ? {
                ...user,
                userNm: user.userNm || currentUser.userNm,
                reviewId: user.reviewId ?? reviewIdFallback,
                status: nextStatus,
              }
            : user,
        )
      : [
          ...existingUsers,
          {
            userId: currentUser.userId,
            userNm: currentUser.userNm || currentUser.userId,
            reviewId: reviewIdFallback,
            status: nextStatus,
          },
        ];

    await postGitMergeRequestsRequestIdApprover(client, {
      pathParams: { requestId },
      body: {
        type: approverState.type,
        process: {
          total: approverState.process.total,
          processing: approverState.process.processing,
        },
        mrApproveUsers: mergedApproverUsers,
      },
    });
  };

  const addCommentInternal = async (payload: MRDetailCommentPayload) => {
    const requestId = currentLoadPayload?.requestId;
    if (!requestId || requestId <= 0) {
      throw new Error('Invalid requestId');
    }

    const mrInfoSeq =
      currentLoadPayload?.mrInfoSeq && currentLoadPayload.mrInfoSeq > 0
        ? currentLoadPayload.mrInfoSeq
        : requestId;

    await addMergeReviewComment({
      mrInfoSeq,
      text: payload.text,
      threadId: payload.threadId,
      parentId: payload.parentId,
      position: payload.position,
      getCurrentUserIdentity,
    });

    // UI 연결:
    // - Overview 탭의 "댓글 작성/답글 등록/리뷰 수정 후 저장"
    // - Changes 탭의 "파일 코멘트 등록/라인 코멘트 등록"
    // API 호출 이유:
    // - /git/projects/merge/review 신스펙(mrInfoSeq/parentId/user/reviewText)으로
    //   댓글(신규: parentId=0, 답글: parentId=threadId)을 등록하기 위함.
    // 메모:
    // - Changes 탭 코멘트는 가능하면 reviewText.position(base/start/head/path/line)을 함께 전송한다.
  };

  const updateCommentInternal = async (payload: MRDetailCommentUpdatePayload) => {
    if (!Number.isFinite(payload.reviewId) || payload.reviewId <= 0) {
      throw new Error('Invalid reviewId');
    }

    const type = payload.type.trim();
    const comment = payload.text.trim();
    if (!type || !comment) {
      throw new Error('Invalid review comment payload');
    }

    const client = getClientApiClient();
    await updateGitProjectsMergeReviewsReviewId(client, {
      pathParams: {
        reviewId: payload.reviewId,
      },
      body: {
        type,
        comment,
        position: payload.position,
      } as {
        type: string;
        comment: string;
      },
    });
  };

  const closeMergeRequestInternal = async (
    comment: string,
    options?: {
      requireReviewer?: boolean;
      reviewerErrorMessage?: string;
    },
  ) => {
    // 상태 전이 메모(close API):
    // - 성공 시 기대 전이: mrStatus O/open -> C/closed (재조회 기준 반영).
    // - 비전이 보장: approver(mrApproveUsers[].status)와 approveStatus는 이 함수에서 직접 변경하지 않는다.
    // - requireReviewer=true일 때는 approver/project member 기반 권한 가드를 선행한다.
    const requestId = currentLoadPayload?.requestId;
    if (!requestId || requestId <= 0) {
      throw new Error('Invalid requestId');
    }

    const resolvedComment = comment.trim();

    const client = getClientApiClient();
    if (options?.requireReviewer) {
      await ensureCurrentUserReviewer(
        client,
        requestId,
        options.reviewerErrorMessage ?? 'Only reviewers can approve or reject.',
      );
    }

    await postGitProjectsMergeRequestsRequestIdClose(client, {
      pathParams: { requestId },
      body: {
        approver: 'reviewer',
        comment: resolvedComment,
      },
    });
  };

  return createMergeRequestDetailActions({
    onLoadDetail: async (payload, callbacks) => {
      const resolvedRequestIdCandidate = Number(payload.requestId ?? payload.mrInfoSeq);
      const resolvedRequestId =
        Number.isFinite(resolvedRequestIdCandidate) && resolvedRequestIdCandidate > 0
          ? Math.floor(resolvedRequestIdCandidate)
          : 0;
      const initialMrInfoSeqNumber = payload.mrInfoSeq && payload.mrInfoSeq > 0
        ? Math.floor(payload.mrInfoSeq)
        : resolvedRequestId;

      currentLoadPayload = {
        ...payload,
        requestId: resolvedRequestId,
        mrInfoSeq: initialMrInfoSeqNumber > 0 ? initialMrInfoSeqNumber : undefined,
      };

      if (!resolvedRequestId) {
        throw new Error('Invalid requestId');
      }

      const client = getClientApiClient();
      let nextData = callbacks?.preserveCurrentData ?? createEmptyDetailData(payload);
      let resolvedMergeRequestIid = toText(payload.mergeRequestIid)?.trim() ?? '';

      const publishUpdate = () => {
        callbacks?.onUpdate?.(nextData);
      };
      const publishComplete = () => {
        callbacks?.onComplete?.(nextData);
      };
      const applyUpdate = (
        updater: (prev: MergeRequestDetailData) => MergeRequestDetailData,
      ) => {
        nextData = updater(nextData);
        publishUpdate();
      };

      const reviewerNameMap = new Map<string, string>();
      const reviewerDetailMap = new Map<string, ReviewerDetail>();
      const requestedReviewerIds = new Set<string>();
      const reviewerAvatarUrlByUserId = new Map<string, string>();
      const currentUser = getCurrentUserIdentity();
      let requesterCandidateIds: string[] = [];
      let currentUserProjectRoleCode: string | undefined;
      let requesterProjectRoleCode: string | undefined;
      let projectMembersCache: ProjectMemberItem[] = [];
      let latestApproverState: MRApproverState | null = null;

      nextData = {
        ...nextData,
        ui: {
          ...nextData.ui,
          currentUserCandidateIds: currentUser?.candidateIds ?? [],
        },
      };

      const getApprovalUiState = (input?: {
        mrStatus?: string | null;
      }) => resolveApprovalPermission({
        approverUsers: latestApproverState?.mrApproveUsers ?? [],
        currentUser,
        reviewerIds: nextData.mr.reviewerIds,
        mrStatus: input?.mrStatus ?? nextData.mr.mrStatus,
      });

      const fetchReviewerDetails = async (candidateReviewerIds: string[]) => {
        const idsToRequest = candidateReviewerIds
          .map((reviewerId) => reviewerId.trim())
          .filter(Boolean)
          .filter((reviewerId) => !isGlobalReviewerToken(reviewerId))
          .filter((reviewerId) => !requestedReviewerIds.has(reviewerId));

        if (idsToRequest.length === 0) {
          return;
        }

        idsToRequest.forEach((reviewerId) => requestedReviewerIds.add(reviewerId));

        try {
          const resolvedProfilesByUserId = await resolveProfilesByUserIds(idsToRequest);
          const { avatarSrcByUserId } = buildResolvedUserMapsById(resolvedProfilesByUserId);
          avatarSrcByUserId.forEach((avatarUrl, userId) => {
            setReviewerAvatarUrl(reviewerAvatarUrlByUserId, userId, avatarUrl);
          });
        } catch {
          // 프로필 조회 실패 시에도 승인자/리뷰어 텍스트 정보 로드는 계속 진행한다.
        }

        // API 호출 이유:
        // - 리뷰어 카드에 표시할 사용자 상세(이름/부서/직책)를 보강하기 위해
        //   리뷰어 수만큼 사용자 상세 API(/mgnt/user/{userId})를 병렬 호출.
        // 참고:
        // - SDK pathParams 타입은 number로 생성되어 있으나, 실제 API 예시는 string userId를 사용.
        //   런타임 경로는 문자열도 허용하므로 타입 캐스팅으로 호출한다.
        await Promise.allSettled(
          idsToRequest.map(async (reviewerId) => {
            const response = await getMgntUserUserIdByUserId(client, {
              pathParams: {
                userId: reviewerId as unknown as number,
              },
            });
            const detail = response?.result?.resultList;
            if (!detail) {
              return;
            }

            const normalizedReviewerId = detail.userId ?? reviewerId;
            reviewerDetailMap.set(normalizedReviewerId, detail);
            if (normalizedReviewerId !== reviewerId) {
              reviewerDetailMap.set(reviewerId, detail);
            }

            applyUpdate((prev) => ({
              ...prev,
              ui: {
                ...prev.ui,
                reviewers: buildApprovalUsers(latestApproverState),
              },
            }));
          }),
        );
      };

      const buildApprovalUsers = (approverState?: MRApproverState | null) => {
        if (approverState && approverState.mrApproveUsers.length > 0) {
          return approverState.mrApproveUsers.flatMap((user) => {
            const normalizedUserId = user.userId?.trim();
            if (!normalizedUserId) {
              return [];
            }
            const matchedProjectMember = projectMembersCache.find((member) => hasIdentity([user.userId], member.userId));
            const matchedDetail =
              reviewerDetailMap.get(user.userId)
              ?? (matchedProjectMember ? reviewerDetailMap.get(matchedProjectMember.userId) : undefined);
            const resolvedDisplayName = resolveUserDisplayName(
              normalizedUserId,
              matchedDetail?.userNm ?? matchedProjectMember?.userNm ?? user.userNm,
            );
            if (!resolvedDisplayName) {
              return [];
            }
            return [{
              id: normalizedUserId,
              name: resolvedDisplayName,
              username:
                matchedDetail?.userId?.trim()
                ?? matchedProjectMember?.userId?.trim()
                ?? normalizedUserId,
              avatarUrl: resolveReviewerAvatarUrl(
                reviewerAvatarUrlByUserId,
                matchedDetail?.userId?.trim()
                ?? matchedProjectMember?.userId?.trim()
                ?? normalizedUserId,
              ),
              userRoleCode: matchedProjectMember?.userRoleCode,
            }];
          });
        }

        return [];
      };

      publishUpdate();

      // API 호출 이유:
      // - Overview 탭 승인 영역(필요 승인 수, 승인자별 상태) 렌더링 데이터를 가능한 빨리 받기 위해
      //   다른 상세 API와 병렬로 선호출.
      const approverPromise: Promise<MRApproverState | null> = (async () => {
        try {
          return await getApproverState(client, resolvedRequestId);
        } catch {
          return null;
        }
      })();

      // API 호출 이유:
      // - MR 상세 페이지의 기본 본문/메타(mrInfoSeq, 제목, 설명, 브랜치, 상태)를 가져오기 위한 필수 호출.
      const baseDetailResponse = await getGitMergeRequestsRequestId(client, {
        pathParams: { requestId: resolvedRequestId },
      }).catch(() => undefined);
      const baseMrInfo = baseDetailResponse?.result?.mrInfo;
      let resolvedMrInfoSeqNumber = initialMrInfoSeqNumber > 0
        ? initialMrInfoSeqNumber
        : resolvedRequestId;
      let resolvedMrInfoSeq = String(resolvedMrInfoSeqNumber);
      let projectId = payload.projectId && payload.projectId > 0
        ? payload.projectId
        : 0;
      let sourceBranchForMergeCheck: string | undefined;
      let targetBranchForMergeCheck: string | undefined;
      let inlineDiffContextState = createMrDetailInlineDiffContextState();

      if (baseMrInfo) {
        const baseMrInfoRaw = baseMrInfo as RawRecord;
        const resolvedMrInfoSeqCandidate = Number(
          baseMrInfo.mrInfoSeq ?? payload.mrInfoSeq ?? resolvedRequestId,
        );
        resolvedMrInfoSeqNumber =
          Number.isFinite(resolvedMrInfoSeqCandidate) && resolvedMrInfoSeqCandidate > 0
            ? Math.floor(resolvedMrInfoSeqCandidate)
            : resolvedRequestId;
        resolvedMrInfoSeq = String(resolvedMrInfoSeqNumber);

        projectId = resolveProjectMrProjectId({
          routeProjectId: projectId,
          mrProjectId: baseMrInfo.prjId,
        });
        sourceBranchForMergeCheck = baseMrInfo.sourceBranchNm ?? undefined;
        targetBranchForMergeCheck = baseMrInfo.targetBranchNm ?? undefined;

        resolvedMergeRequestIid = toText(baseMrInfo.mergeRequestIid)?.trim() ?? '';
        if (!resolvedMergeRequestIid) {
          throw new Error('mergeRequestIid가 없어 프로젝트 기반 MR 상세를 조회할 수 없습니다.');
        }

        currentLoadPayload = {
          ...payload,
          requestId: resolvedRequestId,
          mrInfoSeq: resolvedMrInfoSeqNumber,
          mergeRequestIid: resolvedMergeRequestIid,
        };

        inlineDiffContextState = applyMrDetailInlineDiffMeta(inlineDiffContextState, {
          projectId,
          mrInfoSeq: resolvedMrInfoSeq,
        });

        const requesterName =
          baseMrInfo.requester?.name
          ?? baseMrInfo.mrRequesterNm
          ?? baseMrInfo.mrRequesterId
          ?? nextData.mr.requester?.userNm
          ?? '';

        requesterCandidateIds = collectRequesterCandidateIds(baseMrInfo);
        applyUpdate((prev) => {
          const nextMrStatus = normalizeMrStatusCode(baseMrInfo.mrStatus);
          const approvalPermission = getApprovalUiState({
            mrStatus: nextMrStatus,
          });
          const pluginStateFromBase = updatePluginState(
            [baseMrInfoRaw],
            prev.ui.pluginSettings ?? {},
          );
          const testApproveStatus = resolveTestApproveStatus(
            [baseMrInfoRaw],
            prev.ui.testApproveStatus ?? EMPTY_TEST_APPROVE_STATUS,
          );
          const nextPmsInfo = resolvePmsInfo([baseMrInfoRaw], prev.mr.pmsInfo);
          const linkedTicketSummary = resolveLinkedTicketSummary(
            [baseMrInfoRaw],
            prev.ui.linkedTicketSummary,
          );
          return {
            ...prev,
            mr: {
              ...prev.mr,
              mrInfoSeq: resolvedMrInfoSeqNumber,
              mergeRequestIid: resolvedMergeRequestIid,
              envGrpNm: baseMrInfo.envGrpNm ?? prev.mr.envGrpNm,
              prjId: baseMrInfo.prjId ?? (projectId > 0 ? String(projectId) : prev.mr.prjId),
              prjNm: baseMrInfo.prjNm ?? prev.mr.prjNm,
              sourceBranchNm: baseMrInfo.sourceBranchNm ?? prev.mr.sourceBranchNm,
              targetBranchNm: baseMrInfo.targetBranchNm ?? prev.mr.targetBranchNm,
              mrTitle: baseMrInfo.mrTitle ?? prev.mr.mrTitle,
              mrDesc: baseMrInfo.mrDesc ?? prev.mr.mrDesc,
              mrRequesterId:
                baseMrInfo.mrRequesterId
                ?? baseMrInfo.requester?.username
                ?? prev.mr.mrRequesterId,
              mrRequesterNm:
                baseMrInfo.mrRequesterNm
                ?? prev.mr.mrRequesterNm,
              mrStatus: nextMrStatus,
              requestDttm: baseMrInfo.requestDttm ?? prev.mr.requestDttm,
              approveStatus: baseMrInfo.approveStatus ?? prev.mr.approveStatus,
              reviewerId: baseMrInfo.reviewerId ?? prev.mr.reviewerId,
              reviewerIds: toText(baseMrInfoRaw.reviewerIds) ?? prev.mr.reviewerIds,
              reviewerNm: baseMrInfo.reviewerNm ?? prev.mr.reviewerNm,
              reviewerComment: baseMrInfo.reviewerComment ?? prev.mr.reviewerComment,
              reviewerDttm: baseMrInfo.reviewerDttm ?? prev.mr.reviewerDttm,
              pmsInfo: nextPmsInfo,
              rebase: prev.mr.rebase ?? false,
              rebaseInProgress: prev.mr.rebaseInProgress ?? false,
              mergeStatus:
                readMergeStatus([baseMrInfoRaw])
                ?? prev.mr.mergeStatus,
              hasConflicts:
                readHasConflicts([baseMrInfoRaw])
                ?? prev.mr.hasConflicts,
              requester: requesterName
                ? {
                    ...(prev.mr.requester ?? {}),
                    userNm: requesterName,
                  } as MergeRequestDetailData['mr']['requester']
                : prev.mr.requester,
            },
            ui: {
              ...prev.ui,
              updatedAt: baseMrInfo.reviewerDttm ?? prev.ui.updatedAt,
              canCurrentUserApprove: approvalPermission.canCurrentUserApprove,
              canCurrentUserMerge: resolveCanCurrentUserMerge(currentUser, baseMrInfo),
              currentUserCandidateIds:
                currentUser?.candidateIds
                ?? prev.ui.currentUserCandidateIds
                ?? [],
              currentUserProjectRoleCode:
                currentUserProjectRoleCode ?? prev.ui.currentUserProjectRoleCode,
              requesterProjectRoleCode:
                requesterProjectRoleCode ?? prev.ui.requesterProjectRoleCode,
              approvalScope: approvalPermission.approvalScope,
              pluginKeys: pluginStateFromBase.pluginKeys,
              pluginSettings: pluginStateFromBase.pluginSettings,
              testApproveStatus,
              mergeOptions: resolveMergeOptions([baseMrInfoRaw], prev.ui.mergeOptions),
              linkedTicketSummary,
              linkedMilestoneSummary:
                resolveMergeRequestPmsLinkContext(nextPmsInfo).milestoneId || nextPmsInfo?.milestone
                  ? prev.ui.linkedMilestoneSummary
                  : undefined,
            },
          };
        });
      } else {
        currentLoadPayload = {
          ...payload,
          requestId: resolvedRequestId,
          mrInfoSeq: resolvedMrInfoSeqNumber,
          mergeRequestIid: undefined,
        };
        applyUpdate((prev) => ({
          ...prev,
          mr: {
            ...prev.mr,
            mrInfoSeq: resolvedMrInfoSeqNumber,
            mergeRequestIid: '',
            prjId: projectId > 0 ? String(projectId) : prev.mr.prjId,
          },
        }));
      }

      // TODO(debug-empty-state): 실페이지 QA 종료 후 이 조기 반환 분기 제거.
      if (payload.debugEmptyState) {
        applyUpdate((prev) => ({
          ...prev,
          reviews: [],
          ui: {
            ...prev.ui,
            commits: [],
            diffPreviews: [],
            threads: [],
            inlineDiffContextByThreadId: {},
            stats: {
              ...(prev.ui.stats ?? {
                commits: 0,
                filesChanged: 0,
                additions: 0,
                deletions: 0,
              }),
              commits: 0,
              filesChanged: 0,
              additions: 0,
              deletions: 0,
            },
          },
        }));
        publishComplete();
        return nextData;
      }

      const commitsPromise: Promise<ApiMRCommit[] | undefined> = projectId > 0
        ? (async () => {
            try {
              const commitsResponse = await getGitProjectsProjectIdMergeRequestsRequestIdCommits(client, {
                pathParams: { projectId, requestId: resolvedRequestId },
              });
              return (commitsResponse?.result?.commits ?? []) as ApiMRCommit[];
            } catch {
              return undefined;
            }
          })()
        : Promise.resolve(undefined);

      const pendingTasks: Array<Promise<void>> = [];
      const linkedPmsInfo = nextData.mr.pmsInfo as MergeRequestPmsInfo | undefined;
      const linkedPmsContext = resolveMergeRequestPmsLinkContext(linkedPmsInfo);
      const linkedMilestoneId =
        linkedPmsContext.milestoneId
        ?? resolveLinkedMilestoneId(baseMrInfo ? [baseMrInfo as RawRecord] : [])
        ?? toText(nextData.mr.pmsInfo?.milestone)
        ?? undefined;

      if (linkedPmsContext.pmsId && linkedPmsContext.taskId) {
        pendingTasks.push(
          (async () => {
            try {
              const linkedTicketSummary = await buildLinkedTicketSummary(
                linkedPmsInfo,
                nextData.ui.linkedTicketSummary,
              );
              if (!linkedTicketSummary) {
                return;
              }

              applyUpdate((prev) => ({
                ...prev,
                ui: {
                  ...prev.ui,
                  linkedTicketSummary,
                },
              }));
            } catch {
              // ticket summary 조회 실패 시 pmsInfo fallback을 유지한다.
            }
          })(),
        );
      }

      if (linkedMilestoneId) {
        pendingTasks.push(
          (async () => {
            try {
              const linkedMilestoneSummary = await buildLinkedMilestoneSummary(
                String(linkedMilestoneId),
                linkedPmsContext.pmsId,
              );
              if (!linkedMilestoneSummary) {
                return;
              }

              applyUpdate((prev) => ({
                ...prev,
                ui: {
                  ...prev.ui,
                  linkedMilestoneSummary,
                },
              }));
            } catch {
              // milestone summary 조회 실패 시 우측 탭은 기본 티켓/플러그인 정보만 표시한다.
            }
          })(),
        );
      } else {
        applyUpdate((prev) => ({
          ...prev,
          ui: {
            ...prev.ui,
            linkedMilestoneSummary: undefined,
          },
        }));
      }

      if (projectId > 0) {
        pendingTasks.push(
          (async () => {
            try {
              const projectMembers = await fetchApprovalMembersByRoute({
                mainCode: currentLoadPayload?.mainCode,
                subCode: currentLoadPayload?.subCode,
              });
              projectMembersCache = projectMembers;
              currentUserProjectRoleCode = currentUser
                ? findProjectRoleCode(projectMembers, currentUser.candidateIds)
                : undefined;
              requesterProjectRoleCode = findProjectRoleCode(projectMembers, requesterCandidateIds);

              const approvalPermission = getApprovalUiState({
                mrStatus: nextData.mr.mrStatus,
              });

              applyUpdate((prev) => ({
                ...prev,
                ui: {
                  ...prev.ui,
                  currentUserProjectRoleCode,
                  requesterProjectRoleCode,
                  approvalScope: approvalPermission.approvalScope,
                  canCurrentUserApprove: approvalPermission.canCurrentUserApprove,
                  reviewers: buildReviewerCandidates(projectMembers, reviewerAvatarUrlByUserId),
                },
              }));
            } catch {
              // 프로젝트 멤버/역할 정보 로드 실패 시 기존 승인 권한 계산을 유지
            }
          })(),
        );

        pendingTasks.push(
          (async () => {
            try {
              const securityListResponse = await getMngtSec(client, {
                pathParams: {},
                query: {
                  prjId: String(projectId),
                  deployCode: resolvedMrInfoSeq,
                },
              });

              const mappedSecurity = resolveMrSecurityResolutionFromResponse(securityListResponse);
              const securitySummary = mappedSecurity.summary;

              applyUpdate((prev) => ({
                ...prev,
                ui: {
                  ...prev.ui,
                  securitySummary,
                  testApproveStatus:
                    typeof mappedSecurity.mergeAllowed === 'boolean'
                      ? {
                          ...(prev.ui.testApproveStatus ?? EMPTY_TEST_APPROVE_STATUS),
                          rinoSec: mappedSecurity.mergeAllowed,
                        }
                      : prev.ui.testApproveStatus,
                },
              }));
            } catch {
              // 보안 summary 조회 실패 시 카드를 숨기고 기존 상세 로딩은 계속 진행한다.
            }
          })(),
        );
      }

      pendingTasks.push(
        (async () => {
          try {
            const reviewsResponse = await getGitProjectsMergeReviews(client, {
              pathParams: {},
              query: {
                mrInfoSeq: resolvedMrInfoSeq,
                page: '1',
                perPage: '9999',
              },
            });

            applyUpdate((prev) => ({
              ...prev,
              reviews: (reviewsResponse?.result?.mrReviews ?? []) as MergeRequestReview[],
            }));
          } catch {
            applyUpdate((prev) => ({
              ...prev,
              reviews: [],
            }));
          }
        })(),
      );

      pendingTasks.push(
        (async () => {
          try {
            // MR 상세 Activity는 오래된 항목이 위, 최신 항목이 아래로 보이도록
            // API 기본 정렬(chronological ascending)을 그대로 사용한다.
            const activityResponse = await getUserActivity(client, {
              pathParams: {},
              query: {
                projectId: projectId > 0 ? String(projectId) : undefined,
                mrinfoseq: resolvedMrInfoSeq,
                page: '1',
                pageSize: '200',
              },
            });
            const activityList = activityResponse?.result?.activityList;
            if (!Array.isArray(activityList) || activityList.length === 0) {
              applyUpdate((prev) => ({
                ...prev,
                reviews: [],
                ui: {
                  ...prev.ui,
                  threads: [],
                  inlineDiffContextByThreadId: {},
                  rejectedApprovalEntries: [],
                },
              }));
              return;
            }

            const activityReviewRefreshTargets = collectActivityLatestReviewTargets(
              activityList as ActivityListItem[],
            );
            const latestReviewsByMrInfoSeq = Object.fromEntries(
              await Promise.all(
                activityReviewRefreshTargets.map(async (targetMrInfoSeq) => {
                  try {
                    const reviewsResponse = await getGitProjectsMergeReviews(client, {
                      pathParams: {},
                      query: {
                        mrInfoSeq: targetMrInfoSeq,
                        page: '1',
                        perPage: '9999',
                      },
                    });
                    return [
                      targetMrInfoSeq,
                      (reviewsResponse?.result?.mrReviews ?? []) as ActivityLatestReviewItem[],
                    ] as const;
                  } catch {
                    return [targetMrInfoSeq, [] as ActivityLatestReviewItem[]] as const;
                  }
                }),
              ),
            );
            const activityListWithLatestReviewComments = overlayActivityLatestReviewComments(
              activityList as ActivityListItem[],
              latestReviewsByMrInfoSeq,
            );

            const requiredApis = collectActivityRequiredApis(activityListWithLatestReviewComments);
            const sharedCommits = projectId > 0
              && (requiredApis.includes('mrCommits') || requiredApis.includes('pipelines'))
              ? await commitsPromise
              : undefined;
            let activityCommits: ApiMRCommit[] | undefined;
            let latestPipeline: ActivityPipelineInfo | undefined;
            let latestSecurityPipeline: ActivitySecurityPipelineInfo | undefined;

            if (requiredApis.includes('mrCommits')) {
              activityCommits = sharedCommits;
            }

            if (projectId > 0 && requiredApis.includes('pipelines')) {
              const latestCommitSha = resolveLatestCommitSha(sharedCommits);
              if (latestCommitSha) {
                try {
                  const pipelineResponse = await getBuildPipelineProjectId(client, {
                    pathParams: { projectId },
                    query: {
                      sha: latestCommitSha,
                    },
                  });
                  const pipelines = (pipelineResponse?.result?.pipeline ?? []) as Array<{
                    id?: number | string;
                    status?: string;
                    ref?: string;
                  }>;
                  const latest = [...pipelines].sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0))[0];
                  if (latest) {
                    latestPipeline = {
                      id: toText(latest.id) ?? undefined,
                      status: toText(latest.status) ?? undefined,
                      ref: toText(latest.ref) ?? undefined,
                    };
                  }
                } catch {
                  latestPipeline = undefined;
                }
              }
            }

            if (projectId > 0 && requiredApis.includes('securityPipeline')) {
              try {
                latestSecurityPipeline = await loadLatestSecurityPipelineStatus(client, projectId);
              } catch {
                latestSecurityPipeline = undefined;
              }
            }

            const activityListWithResolvedUsers = await enrichActivityListWithResolvedUsers(
              activityListWithLatestReviewComments,
            );
            const milestoneLabelMaps = await fetchMilestoneTemplateLabelMapsByTaskIds(
              collectMilestoneTaskIds(activityListWithResolvedUsers),
            );

            const mapped = mapActivityListToReviewData(
              activityListWithResolvedUsers,
              {
                context: {
                  fallbackMrInfoSeq: resolvedMrInfoSeq,
                  projectId,
                  repositoryLabel: buildProjectPath(
                    currentLoadPayload?.mainCode,
                    currentLoadPayload?.subCode,
                    currentLoadPayload?.repoCode,
                  ),
                  summaryVariant: 'withRepository',
                  sourceBranch: sourceBranchForMergeCheck ?? nextData.mr.sourceBranchNm ?? undefined,
                  commits: activityCommits,
                  latestPipeline,
                  latestSecurityPipeline,
                },
                resolveContext: (item) => resolveActivityMilestoneTemplateLabels(item, milestoneLabelMaps),
              },
            );
            inlineDiffContextState = applyMrDetailInlineDiffThreads(inlineDiffContextState, mapped.threads);
            applyUpdate((prev) => ({
              ...prev,
              ui: {
                ...prev.ui,
                threads: mapped.threads,
                inlineDiffContextByThreadId: resolveMrDetailInlineDiffContextByState(inlineDiffContextState),
                rejectedApprovalEntries: collectRejectedApprovalEntries(
                  mapped.threads,
                  latestApproverState?.mrApproveUsers.map((user) => user.userId) ?? [],
                ),
              },
            }));
          } catch {
            applyUpdate((prev) => ({
              ...prev,
              ui: {
                ...prev.ui,
                threads: [],
                inlineDiffContextByThreadId: {},
                rejectedApprovalEntries: [],
              },
            }));
          }
        })(),
      );

      pendingTasks.push(
        (async () => {
          const approverInfo = await approverPromise;
          if (!approverInfo) {
            return;
          }
          latestApproverState = approverInfo;
          approverInfo.mrApproveUsers.forEach((user) => {
            if (!user.userId) {
              return;
            }
            reviewerNameMap.set(user.userId, user.userNm || user.userId);
          });

          if (approverInfo.mrApproveUsers.length > 0) {
            await fetchReviewerDetails(approverInfo.mrApproveUsers.map((user) => user.userId));
          }

          const requiredFromProcess =
            typeof approverInfo.process.total === 'number' && approverInfo.process.total > 0
              ? approverInfo.process.total
              : undefined;
          const approvalSummary = {
            required:
              requiredFromProcess
              ?? (approverInfo.mrApproveUsers.length > 0 ? approverInfo.mrApproveUsers.length : 1),
            approved: approverInfo.mrApproveUsers.filter((user) => user.status).length,
            processing: approverInfo.process.processing,
          };
          const currentUserReview = currentUser
            ? approverInfo.mrApproveUsers.find((user) =>
                hasIdentity(currentUser.candidateIds, user.userId),
              )
            : undefined;
          const hasCurrentUserApproved = Boolean(currentUserReview?.status);
          const approvalPermission = getApprovalUiState({
            mrStatus: nextData.mr.mrStatus,
          });

          applyUpdate((prev) => ({
            ...prev,
            ui: {
              ...prev.ui,
              approverInfo,
              approvalSummary,
              currentUserProjectRoleCode:
                currentUserProjectRoleCode ?? prev.ui.currentUserProjectRoleCode,
              requesterProjectRoleCode:
                requesterProjectRoleCode ?? prev.ui.requesterProjectRoleCode,
              approvalScope: approvalPermission.approvalScope,
              canCurrentUserApprove: approvalPermission.canCurrentUserApprove,
              hasCurrentUserApproved,
              reviewers:
                projectMembersCache.length > 0
                  ? buildReviewerCandidates(projectMembersCache, reviewerAvatarUrlByUserId)
                  : prev.ui.reviewers,
            },
          }));
        })(),
      );

      if (projectId > 0) {
        pendingTasks.push(
          (async () => {
            // API 호출 이유:
            // - projectId 기반 상세 응답에서 reference/merge 관련 메타를 보강하기 위함.
            try {
              const projectMrDetailRequestId = resolveProjectMrDetailRequestId({
                requestId: resolvedRequestId,
                mergeRequestIid: resolvedMergeRequestIid,
              });
              if (projectMrDetailRequestId <= 0) {
                return;
              }
              const projectDetailResponse = await getGitProjectProjectIdMergeRequestsRequestId(client, {
                pathParams: { projectId, requestId: projectMrDetailRequestId },
              });
              const projectMr = projectDetailResponse?.result?.mr;
              if (!projectMr) {
                return;
              }
              const projectMrRaw = projectMr as RawRecord;
              applyUpdate((prev) => {
                const nextMrStatus = normalizeMrStatusCode(projectMr.state ?? prev.mr.mrStatus);
                const approvalPermission = getApprovalUiState({
                  mrStatus: nextMrStatus,
                });
                const pluginStateFromProject = updatePluginState(
                  [projectMrRaw],
                  prev.ui.pluginSettings ?? {},
                );
                const testApproveStatus = resolveTestApproveStatus(
                  [projectMrRaw],
                  prev.ui.testApproveStatus ?? EMPTY_TEST_APPROVE_STATUS,
                );
                const nextPmsInfo = resolvePmsInfo([projectMrRaw], prev.mr.pmsInfo);
                const linkedTicketSummary = resolveLinkedTicketSummary(
                  [projectMrRaw],
                  prev.ui.linkedTicketSummary,
                );
                return {
                  ...prev,
                  mr: {
                    ...prev.mr,
                    sourceBranchNm: resolveProjectMrCoreField({
                      currentValue: prev.mr.sourceBranchNm,
                      projectValue: projectMr.sourceBranch,
                    }),
                    targetBranchNm: resolveProjectMrCoreField({
                      currentValue: prev.mr.targetBranchNm,
                      projectValue: projectMr.targetBranch,
                    }),
                    mrTitle: resolveProjectMrCoreField({
                      currentValue: prev.mr.mrTitle,
                      projectValue: projectMr.title,
                    }),
                    mrDesc: resolveProjectMrCoreField({
                      currentValue: prev.mr.mrDesc,
                      projectValue: projectMr.description,
                    }),
                    mrStatus: nextMrStatus,
                    requestDttm: projectMr.createdAt ?? prev.mr.requestDttm,
                    reviewerDttm: projectMr.updatedAt ?? prev.mr.reviewerDttm,
                    pmsInfo: resolveProjectMrPmsInfo(prev.mr.pmsInfo, nextPmsInfo),
                    rebase:
                      typeof projectMr.rebase === 'boolean'
                        ? projectMr.rebase
                        : prev.mr.rebase,
                    rebaseInProgress:
                      typeof projectMr.rebaseInProgress === 'boolean'
                        ? projectMr.rebaseInProgress
                        : prev.mr.rebaseInProgress,
                    mergeStatus:
                      normalizeMergeStatus(projectMr.mergeStatus)
                      ?? prev.mr.mergeStatus,
                    hasConflicts:
                      readHasConflicts([projectMrRaw])
                      ?? prev.mr.hasConflicts,
                  },
                  ui: {
                    ...prev.ui,
                    updatedAt: projectMr.updatedAt ?? prev.ui.updatedAt,
                    currentUserProjectRoleCode:
                      currentUserProjectRoleCode ?? prev.ui.currentUserProjectRoleCode,
                    requesterProjectRoleCode:
                      requesterProjectRoleCode ?? prev.ui.requesterProjectRoleCode,
                    approvalScope: approvalPermission.approvalScope,
                    canCurrentUserApprove: approvalPermission.canCurrentUserApprove,
                    pluginKeys: pluginStateFromProject.pluginKeys,
                    pluginSettings: pluginStateFromProject.pluginSettings,
                    testApproveStatus,
                    mergeOptions: resolveMergeOptions([projectMrRaw], prev.ui.mergeOptions),
                    linkedTicketSummary: prev.ui.linkedTicketSummary ?? linkedTicketSummary,
                    linkedMilestoneSummary:
                      resolveMergeRequestPmsLinkContext(prev.mr.pmsInfo ?? nextPmsInfo).milestoneId
                      || (prev.mr.pmsInfo ?? nextPmsInfo)?.milestone
                        ? prev.ui.linkedMilestoneSummary
                        : undefined,
                  },
                };
              });
            } catch {
              // 상세 보강 실패 시 기존 로드된 데이터 유지
            }
          })(),
        );

        pendingTasks.push(
          (async () => {
            // API 호출 이유:
            // - 머지 가능 여부/충돌(hasConflicts) 정보를 받아 머지 가능 상태를 보강하기 위함.
            try {
              const mergeCheckResponse = await getGitProjectProjectIdMergeRequestsRequestIdCheck(client, {
                pathParams: { projectId, requestId: resolvedRequestId },
                query: {
                  sourceBranch: sourceBranchForMergeCheck ?? undefined,
                  targetBranch: targetBranchForMergeCheck ?? undefined,
                },
              });
              const mergeCheckMr = mergeCheckResponse?.result?.mr;
              const mergeCheckMrRaw = mergeCheckMr as RawRecord | undefined;
              const hasConflicts = mergeCheckMr?.hasConflicts;
              const hasRebaseState =
                typeof mergeCheckMr?.rebase === 'boolean'
                || typeof mergeCheckMr?.rebaseInProgress === 'boolean';
              const hasMergeOptionState = hasMergeOptionField([mergeCheckMrRaw]);
              if (typeof hasConflicts !== 'boolean' && !hasRebaseState && !hasMergeOptionState) {
                return;
              }

              applyUpdate((prev) => ({
                ...prev,
                mr: {
                  ...prev.mr,
                  approveStatus:
                    typeof hasConflicts === 'boolean'
                      ? (
                          isRejectedApproveStatus(prev.mr.approveStatus)
                            ? prev.mr.approveStatus
                            : hasConflicts
                              ? 'blocked'
                              : (prev.mr.approveStatus || 'pending')
                        )
                      : prev.mr.approveStatus,
                  rebase:
                    typeof mergeCheckMr?.rebase === 'boolean'
                      ? mergeCheckMr.rebase
                      : prev.mr.rebase,
                  rebaseInProgress:
                    typeof mergeCheckMr?.rebaseInProgress === 'boolean'
                      ? mergeCheckMr.rebaseInProgress
                      : prev.mr.rebaseInProgress,
                  mergeError:
                    toText(mergeCheckMr?.mergeError)
                    ?? prev.mr.mergeError,
                  mergeStatus:
                    normalizeMergeStatus(mergeCheckMr?.mergeStatus)
                    ?? readMergeStatus([mergeCheckMrRaw])
                    ?? prev.mr.mergeStatus,
                  hasConflicts:
                    typeof hasConflicts === 'boolean'
                      ? hasConflicts
                      : readHasConflicts([mergeCheckMrRaw])
                        ?? prev.mr.hasConflicts,
                },
                ui: {
                  ...prev.ui,
                  mergeOptions: resolveMergeOptions([mergeCheckMrRaw], prev.ui.mergeOptions),
                },
              }));
            } catch {
              // 머지 체크 실패 시 기존 로드된 데이터 유지
            }
          })(),
        );

        pendingTasks.push(
          (async () => {
            // API 호출 이유:
            // - Commits 탭 목록 렌더링에 필요한 커밋 리스트를 가져오기 위함.
            // - 함께 커밋 개수/최신 커밋 시각을 갱신해 상세 메타(ui.stats, updatedAt)도 보강.
            const commits = await commitsPromise;
            if (!commits) {
              // 커밋 메타 보강 실패 시 기존 로드된 데이터 유지
              return;
            }

            const latestCommitSha = resolveLatestCommitSha(commits);
            const mappedCommits = commits.map((commit, index) => toDetailCommitItem(commit, index));
            const latestCommitAt = mappedCommits[0]?.committedAt;

            applyUpdate((prev) => ({
              ...prev,
              ui: {
                ...prev.ui,
                pipelineQuerySha: latestCommitSha,
                updatedAt: latestCommitAt ?? prev.ui.updatedAt,
                commits: mappedCommits,
                stats: {
                  ...(prev.ui.stats ?? {
                    commits: 0,
                    filesChanged: 0,
                    additions: 0,
                    deletions: 0,
                  }),
                  commits: mappedCommits.length,
                },
              },
            }));

            const commitAuthorNames = Array.from(
              new Set(mappedCommits.map((commit) => commit.authorName?.trim()).filter(Boolean) as string[]),
            );
            try {
              const [profiles, tags, builds] = await Promise.all([
                resolveProfilesByUserNames(commitAuthorNames, client),
                getGitProjectsProjectIdRepositoryTags(client, { pathParams: { projectId } })
                  .then(response => response?.result?.tags ?? []).catch(() => []),
                getBuildPipelineProjectId(client, { pathParams: { projectId }, query: {} })
                  .then(response => response?.result).catch(() => undefined),
              ]);
              const enrichedCommits = mappedCommits.map((commit) => ({
                ...commit,
                authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(profiles, commit.authorName),
                tags: getMatchedTagNames(tags as RepositoryTag[], commit.id),
                pipelineStatus: selectRepresentativePipelineStatus({
                  pipelines: (builds?.pipeline ?? []) as BuildPipelineItem[],
                  infos: (builds?.info ?? []) as BuildPipelineInfo[],
                  commitId: commit.id,
                }),
              }));

              applyUpdate((prev) => ({
                ...prev,
                ui: {
                  ...prev.ui,
                  commits: enrichedCommits,
                },
              }));
            } catch {
              // 아바타 보강 실패 시 기본 커밋 메타는 유지한다.
            }
          })(),
        );

        pendingTasks.push(
          (async () => {
            if (!projectId || projectId <= 0) {
              return;
            }

            if (!sourceBranchForMergeCheck?.trim() && !targetBranchForMergeCheck?.trim()) {
              return;
            }

            try {
              const branchResponse = await getGitProjectsProjectIdRepositoryBranches(client, {
                pathParams: { projectId },
              });
              const branchList = ((branchResponse?.result?.branches ?? []) as RawRecord[]);

              applyUpdate((prev) => ({
                ...prev,
                ui: {
                  ...prev.ui,
                  sourceBranchHeadSha:
                    resolveBranchHeadSha(branchList, sourceBranchForMergeCheck)
                    ?? prev.ui.sourceBranchHeadSha,
                  targetBranchHeadSha:
                    resolveBranchHeadSha(branchList, targetBranchForMergeCheck)
                    ?? prev.ui.targetBranchHeadSha,
                },
              }));
            } catch {
              // 브랜치 head 조회 실패 시 기존 상세 데이터 유지
            }
          })(),
        );

        pendingTasks.push(
          (async () => {
            // API 호출 이유:
            // - Changes 탭 파일 목록/코드 diff 렌더링에 필요한 MR diff(newdiff) 데이터를 가져오기 위함.
            // - 함께 파일 수, 추가/삭제 라인 수를 ui.stats에 반영해 변경 메타를 보강.
            try {
              const diffResponse = await getGitProjectsProjectIdMergeRequestsRequestIdNewdiff(client, {
                pathParams: { projectId, requestId: resolvedRequestId },
                query: {
                  // pageSize가 없으면 기본 페이지 크기로 일부 파일만 내려올 수 있어 충분히 크게 요청.
                  page: '1',
                  pageSize: '1000',
                },
              });

              const diffItems = (diffResponse?.result?.MRdiff ?? []) as ApiMRDiffItem[];
              inlineDiffContextState = applyMrDetailInlineDiffItems(inlineDiffContextState, diffItems);
              const diffRef = diffResponse?.result?.MRdiffRef as ApiMRDiffRef | undefined;
              inlineDiffContextState = applyMrDetailInlineDiffRefs(inlineDiffContextState, toDiffRefs(diffRef));
              const mappedDiff = mapDiffPreviews(diffItems, diffRef);

              applyUpdate((prev) => ({
                ...prev,
                ui: {
                  ...prev.ui,
                  diffPreviews: mappedDiff.previews,
                  inlineDiffContextByThreadId: resolveMrDetailInlineDiffContextByState(inlineDiffContextState),
                  stats: {
                    ...(prev.ui.stats ?? {
                      commits: 0,
                      filesChanged: 0,
                      additions: 0,
                      deletions: 0,
                    }),
                    filesChanged: mappedDiff.previews.length,
                    additions: mappedDiff.additions,
                    deletions: mappedDiff.deletions,
                  },
                },
              }));
            } catch {
              // diff 로드 실패 시 기존 데이터 유지
            }
          })(),
        );
      }

      await Promise.allSettled(pendingTasks);
      publishComplete();
      return nextData;
    },
    onSearchTaskProjects: async (keyword) => {
      const normalizedKeyword = toText(keyword)?.trim();

      if (!normalizedKeyword && latestApprovedProjects.length === 0) {
        latestApprovedProjects = await fetchPmsProjects('APPROVED').catch((error) => {
          console.error('[MR Detail] Failed to load approved PMS projects.', error);
          return [] as PmsProjectItem[];
        });
      }

      const candidateProjects = normalizedKeyword
        ? await fetchPmsProjects('APPROVED', { projectName: normalizedKeyword }).catch((error) => {
            console.error('[MR Detail] Failed to search PMS projects.', error);
            return [] as PmsProjectItem[];
          })
        : latestApprovedProjects;

      return buildTaskProjectOptions(candidateProjects);
    },
    onSearchTasks: async ({ keyword, projectId }) => {
      const normalizedKeyword = toText(keyword)?.trim();
      if (!Number.isFinite(projectId) || projectId <= 0) {
        return [];
      }

      const currentUserId = resolveCurrentUserId();
      if (latestApprovedProjects.length === 0) {
        latestApprovedProjects = await fetchPmsProjects('APPROVED').catch((error) => {
          console.error('[MR Detail] Failed to refresh approved PMS projects.', error);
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

      return buildTaskMilestoneDetail(milestone, milestoneTasks, columns);
    },
    onAddComment: addCommentInternal,
    onUpdateComment: updateCommentInternal,
    onApproveWithComment: async (payload) => {
      // 스펙 메모:
      // - "MR 승인"은 승인 상태 갱신 + 코멘트 등록을 함께 처리한다.
      // - 승인 상태 갱신은 updateCurrentUserApprovalStatus를 통해
      //   최신 approver 리스트 기반 전체 병합 POST 규칙을 동일하게 적용한다.
      await updateCurrentUserApprovalStatus(true);
      await addCommentInternal(payload);
    },
    onRejectWithComment: async (payload) => {
      // 스펙 메모:
      // - "승인 반려"는 더 이상 approver/review API를 사용하지 않는다.
      // - MR close API를 호출하고, 작성 코멘트는 close API comment 필드로 전달한다.
      // 상태 전이 메모(onRejectWithComment):
      // - 권한: approver 또는 all-members 규칙에 따라 현재 사용자가 승인 가능해야 수행 가능.
      // - 전이: mrStatus만 closed로 전이시키며, approveStatus / mrApproveUsers는 유지.
      await closeMergeRequestInternal(payload.text, {
        requireReviewer: true,
      });
    },
    onResolveThread: async () => {
      // UI 연결:
      // - Overview 탭 ReviewThreadList의 "Resolve / Reopen" 버튼
      // API 추천:
      // - 우선 후보: postGitProjectsMergeReview(...)
      // 메모:
      // - 현재 lib/api-sdk에는 thread status(해결/재오픈) 전용 함수가 명확히 노출되지 않아
      //   백엔드 스펙 확인 후 전용 endpoint가 생기면 해당 함수로 교체 권장.
    },
    onApprove: async () => {
      // API 호출 이유:
      // - /git/merge/requests/{requestId}/approver는 POST 시 리스트 전체를 덮어쓰기 때문에
      //   먼저 최신 mrApproveUsers를 조회한 뒤 현재 사용자 승인(true) 상태를 병합해 전송해야 한다.
      // - 승인자 source는 approver 이력(mrApproveUsers) 하나만 사용한다.
      await updateCurrentUserApprovalStatus(true);
    },
    onCancelApproval: async () => {
      // API 호출 이유:
      // - 승인과 동일하게 최신 리스트를 조회 후 현재 사용자 상태를 false(미리뷰)로 병합해
      //   전체 mrApproveUsers를 다시 전송한다.
      // - 다른 리뷰어의 기존 승인/반려 이력은 유지되어야 하므로
      //   현재 사용자 항목만 갱신/추가하고 나머지 항목은 그대로 보존한다.
      await updateCurrentUserApprovalStatus(false);
    },
    onNotifyApprovalRequest: async () => {
      const requestId = currentLoadPayload?.requestId;
      if (!requestId || requestId <= 0) {
        throw new Error('Invalid requestId');
      }

      const client = getClientApiClient();
      await getGitMergeRequestsRequestIdNoti(client, {
        pathParams: { requestId: String(requestId) },
      });
    },
    onOpenInGitlab: () => {
      // UI 연결:
      // - 현재 MRDetailScreen에는 직접 호출 버튼이 아직 없음(추후 헤더/액션 버튼 연결 대상)
      // API 추천:
      // - 없음 (외부 링크 오픈은 보통 API 호출 없이 window.open 사용)
      // 보조 후보:
      // - URL 데이터가 없으면 getGitProjectProjectIdMergeRequestsRequestIdCheck(...) 응답의
      //   references.full 등을 사용해 링크 구성 검토.
    },
    onToggleMrStatus: async () => {
      // API 호출 이유:
      // - 현재 SDK에 MR 상태 토글 전용 endpoint는 close만 노출되어 있어 해당 API를 사용.
      await closeMergeRequestInternal('close');

      const requestId = currentLoadPayload?.requestId;
      if (!requestId || requestId <= 0) {
        throw new Error('Invalid requestId');
      }
      const client = getClientApiClient();
      const detailResponse = await getGitMergeRequestsRequestId(client, {
        pathParams: { requestId },
      });
      return normalizeMrStatusCode(detailResponse?.result?.mrInfo?.mrStatus);
    },
    onRebase: async () => {
      const requestId = currentLoadPayload?.requestId;
      if (!requestId || requestId <= 0) {
        throw new Error('Invalid requestId');
      }

      // API 호출 이유:
      // - MR에 rebase=true 상태가 설정된 경우, approve API를 호출하면
      //   백엔드에서 rebase 작업이 시작되고 rebaseInProgress 상태로 전환된다.
      const client = getClientApiClient();
      await postGitProjectsMergeRequestsRequestIdApprove(client, {
        pathParams: { requestId },
        body: {"approver": "reviewer"},
      });
    },
    onMerge: async ({ }) => {
      const requestId = currentLoadPayload?.requestId;
      if (!requestId || requestId <= 0) {
        throw new Error('Invalid requestId');
      }

      const client = getClientApiClient();

      // API 호출 이유:
      // - 머지 버튼 클릭 시점의 최종 옵션(브랜치 삭제/스쿼시)을 포함해서
      //   실제 merge(approve 단계) 처리를 요청하기 위함.
      // 참고:
      // - 현재 SDK body 타입에는 approver/comment만 노출되어 있어
      //   확장 필드는 호환 body 형태로 함께 전달한다.
      await postGitProjectsMergeRequestsRequestIdApprove(client, {
        pathParams: { requestId },
        body: {"approver": "reviewer"},
      });
    },
    onUpdateMergeRequest: async (payload) => {
      // UI 연결:
      // - 헤더 영역 "Edit description" -> "Save"
      // API 호출 이유:
      // - MR 설명/PMS/플러그인 설정을 저장하고, reviewer 변경 시 approver(mrApproveUsers)도 함께 동기화한다.
      const requestId = currentLoadPayload?.requestId;
      if (!requestId || requestId <= 0) {
        throw new Error('Invalid requestId');
      }

      const client = getClientApiClient();
      const detailResponse = await getGitMergeRequestsRequestId(client, {
        pathParams: { requestId },
      });
      const mrInfo = detailResponse?.result?.mrInfo;
      if (!mrInfo) {
        throw new Error('Failed to load merge request detail');
      }

      const projectId = resolveProjectMrProjectId({
        routeProjectId: currentLoadPayload?.projectId,
        mrProjectId: mrInfo.prjId,
      });
      if (projectId <= 0) {
        throw new Error('Invalid projectId');
      }

      const mrInfoSeqNumberCandidate = Number(
        mrInfo.mrInfoSeq ?? currentLoadPayload?.mrInfoSeq ?? requestId,
      );
      const mrInfoSeqNumber = Number.isFinite(mrInfoSeqNumberCandidate) && mrInfoSeqNumberCandidate > 0
        ? Math.floor(mrInfoSeqNumberCandidate)
        : requestId;
      const mrInfoSeq = String(mrInfoSeqNumber);
      const sourceBranch = toText(mrInfo.sourceBranchNm) ?? '';
      const projectName = toText(mrInfo.prjNm) ?? (toText(currentLoadPayload?.repoCode) ?? '');
      const requestBody = buildMrDetailUpdateRequestBody({
        mrInfoSeq: mrInfoSeqNumber,
        description: payload.description,
        issueId: payload.issueId,
        milestoneId: payload.milestoneId,
        pmsInfo: toPmsInfo(payload.pmsInfo, payload.issueId, payload.milestoneId),
        deleteSourceBranchAfterMerge: payload.deleteSourceBranchAfterMerge,
        pluginsInfo: toPluginsInfo({
          pluginSettings: payload.pluginSettings ?? {},
          sourceBranch,
          projectId,
          projectName,
          mainCode: currentLoadPayload?.mainCode,
          subCode: currentLoadPayload?.subCode,
          repoCode: currentLoadPayload?.repoCode,
          mrInfoSeq,
        }),
      });

      await updateGitProjectsProjectIdMergeRequests(client, {
        pathParams: { projectId },
        body: requestBody as UpdateGitProjectsProjectIdMergeRequestsRequestBody,
      });

      const nextReviewerIds = normalizeApproverIds(payload.approverIds);
      const approverState = await getApproverState(client, requestId).catch(() => normalizeApproverState());

      const displayNameByUserId = new Map<string, string>();
      approverState.mrApproveUsers.forEach((user) => {
        const normalizedUserId = user.userId?.trim();
        const resolvedDisplayName = resolveUserDisplayName(normalizedUserId, user.userNm);
        if (!normalizedUserId) {
          return;
        }
        if (resolvedDisplayName) {
          displayNameByUserId.set(normalizedUserId, resolvedDisplayName);
        }
      });

      try {
        const projectMembers = await fetchApprovalMembersByRoute({
          mainCode: currentLoadPayload?.mainCode,
          subCode: currentLoadPayload?.subCode,
        });
        projectMembers.forEach((member) => {
          const normalizedUserId = member.userId?.trim();
          const resolvedDisplayName = resolveUserDisplayName(normalizedUserId, member.userNm);
          if (normalizedUserId && resolvedDisplayName) {
            displayNameByUserId.set(normalizedUserId, resolvedDisplayName);
          }
        });
      } catch {
        // 프로젝트 멤버 이름 보강 실패 시 기존 이름 데이터만 사용한다.
      }

      const unresolvedReviewerIds = nextReviewerIds.filter((reviewerId) => !displayNameByUserId.has(reviewerId));
      if (unresolvedReviewerIds.length > 0) {
        await Promise.allSettled(
          unresolvedReviewerIds.map(async (reviewerId) => {
            const response = await getMgntUserUserIdByUserId(client, {
              pathParams: {
                userId: reviewerId as unknown as number,
              },
            });
            const detail = response?.result?.resultList;
            const normalizedUserId = detail?.userId?.trim();
            const resolvedDisplayName = resolveUserDisplayName(
              normalizedUserId ?? reviewerId,
              detail?.userNm,
            );
            if (normalizedUserId && resolvedDisplayName) {
              displayNameByUserId.set(normalizedUserId, resolvedDisplayName);
            }
            if (resolvedDisplayName) {
              displayNameByUserId.set(reviewerId, resolvedDisplayName);
            }
          }),
        );
      }

      const existingApproverByUserKey = new Map(
        approverState.mrApproveUsers
          .map((user) => {
            const normalizedUserId = user.userId?.trim().toLowerCase();
            return normalizedUserId ? [normalizedUserId, user] as const : null;
          })
          .filter((entry): entry is readonly [string, MRApproverUser] => Boolean(entry)),
      );

      const nextApproverUsers: MRApproverUser[] = nextReviewerIds.map((reviewerId) => {
        const existingUser = existingApproverByUserKey.get(reviewerId.toLowerCase());
        const resolvedDisplayName =
          displayNameByUserId.get(reviewerId)
          ?? resolveUserDisplayName(existingUser?.userId, existingUser?.userNm)
          ?? '';
        return {
          userId: reviewerId,
          userNm: resolvedDisplayName,
          reviewId: existingUser?.reviewId,
          status: existingUser?.status ?? false,
        };
      });

      await postGitMergeRequestsRequestIdApprover(client, {
        pathParams: { requestId },
        body: {
          type: approverState.type,
          process: {
            total: nextReviewerIds.length,
            processing: 0,
          },
          mrApproveUsers: nextApproverUsers,
        },
      });
    },
    onLoadPipelines: async ({ projectId, sha }) => {
      // TODO(debug-empty-state): 실페이지 QA 종료 후 파이프라인 empty 강제 분기 제거.
      if (currentLoadPayload?.debugEmptyState) {
        return [];
      }

      const normalizedSha = sha.trim();
      if (projectId <= 0 || !normalizedSha) {
        return [];
      }

      const client = getClientApiClient();
      const response = await getBuildPipelineProjectId(client, {
        pathParams: { projectId },
        query: { sha: normalizedSha },
      });
      latestPipelineProjectId = projectId;

      const infos = (response?.result?.info ?? []) as Array<{
        adminId?: string | number;
        cicdToolNm?: string;
      }>;
      const primaryInfo = infos[0];
      latestCicdToolName = toText(primaryInfo?.cicdToolNm);
      latestGitlabRunnerId = toPositiveInteger(primaryInfo?.adminId) ?? projectId;
      latestPipelineActionMetaByIid.clear();

      const pipelines = (response?.result?.pipeline ?? []) as Array<{
        id?: number;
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
        web_url?: string;
      }>;

      const toPipelineStatus = (rawStatus?: string): PipelineListStatus => {
        const normalized = rawStatus?.trim().toLowerCase();
        if (normalized === 'success' || normalized === 'passed' || normalized === 'succeeded') return 'success';
        if (normalized === 'failed' || normalized === 'failure' || normalized === 'error') return 'failed';
        if (normalized === 'running' || normalized === 'in_progress' || normalized === 'inprogress') return 'running';
        if (normalized === 'canceled' || normalized === 'cancelled' || normalized === 'aborted') return 'canceled';
        return 'pending';
      };

      const toDurationSec = (value: unknown): number | undefined => {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return Math.floor(value);
        if (typeof value === 'string') {
          const parsed = Number(value);
          if (Number.isFinite(parsed) && parsed >= 0) return Math.floor(parsed);
        }
        return undefined;
      };

      const toIsoDate = (value: unknown): string | undefined => {
        if (typeof value !== 'string' || !value.trim()) return undefined;
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) return undefined;
        return parsed.toISOString();
      };

      const inferDuration = (startedAt?: string, finishedAt?: string): number | undefined => {
        if (!startedAt || !finishedAt) return undefined;
        const diff = new Date(finishedAt).getTime() - new Date(startedAt).getTime();
        if (Number.isNaN(diff) || diff < 0) return undefined;
        return Math.floor(diff / 1000);
      };

      const items: PipelineListItem[] = [...pipelines]
        .sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0))
        .map((pipeline, index) => {
          const iid = String(pipeline.id ?? `pipeline-${index + 1}`);
          const commitSha = pipeline.sha ?? '-';
          const startedAt = toIsoDate(pipeline.started_at ?? pipeline.created_at);
          const finishedAt = toIsoDate(pipeline.finished_at ?? pipeline.updated_at);
          const durationSec =
            toDurationSec(pipeline.duration ?? pipeline.durationSec ?? pipeline.duration_time ?? pipeline.durationTime)
            ?? inferDuration(startedAt, finishedAt);

          return {
            id: `pipeline-${iid}`,
            iid,
            name: `Pipeline #${iid}`,
            status: toPipelineStatus(pipeline.status),
            refName: pipeline.ref ?? '-',
            commitSha,
            commitTitle: commitSha === '-' ? 'Pipeline 실행' : `Commit ${commitSha.slice(0, 8)}`,
            triggeredBy: '-',
            jobsCount: 0,
            startedAt,
            durationSec,
            stages: [],
          };
        });

      // Stage 상세 보강
      const detailResults = await Promise.allSettled(
        items.map(async (item) => {
          const detailResponse = await client.request<{
            result?: { detail?: Record<string, unknown> };
          }>({
            method: 'GET',
            url: `/gitlabrunner/build/pipeline/${projectId}/${encodeURIComponent(item.iid)}`,
          });

          const detail = resolvePipelineDetailRecord(detailResponse.data);
          const rawStages = Array.isArray(detail.stages) ? detail.stages as Array<Record<string, unknown>> : [];

          const toJobStatus = (s: unknown): PipelineListStatus => toPipelineStatus(typeof s === 'string' ? s : undefined);

          const stages: PipelineListStage[] = rawStages.map((stage, stageIndex) => {
            const name = (typeof stage.name === 'string' ? stage.name : null)
              ?? (typeof stage.displayName === 'string' ? stage.displayName : null)
              ?? (typeof stage.stageNm === 'string' ? stage.stageNm : null)
              ?? `stage-${stageIndex + 1}`;
            const rawJobs = [
              ...(Array.isArray(stage.jobs) ? stage.jobs as Array<Record<string, unknown>> : []),
              ...(Array.isArray(stage.jobList) ? stage.jobList as Array<Record<string, unknown>> : []),
              ...(Array.isArray(stage.job_list) ? stage.job_list as Array<Record<string, unknown>> : []),
              ...(Array.isArray(stage.builds) ? stage.builds as Array<Record<string, unknown>> : []),
              ...(Array.isArray(stage.buildList) ? stage.buildList as Array<Record<string, unknown>> : []),
              ...(Array.isArray(stage.build_list) ? stage.build_list as Array<Record<string, unknown>> : []),
              ...(Array.isArray(stage.nodes) ? stage.nodes as Array<Record<string, unknown>> : []),
              ...(Array.isArray(stage.logList) ? stage.logList as Array<Record<string, unknown>> : []),
            ];
            const jobs: PipelineListStageJob[] = rawJobs.map((job, jobIndex) => ({
              id: String(job.id ?? job.buildId ?? job.nodeId ?? job.jobId ?? `${name}-job-${jobIndex + 1}`),
              name: (typeof job.name === 'string' ? job.name : null)
                ?? (typeof job.displayName === 'string' ? job.displayName : null)
                ?? (typeof job.nodeNm === 'string' ? job.nodeNm : null)
                ?? (typeof job.jobName === 'string' ? job.jobName : null)
                ?? `${name} / job-${jobIndex + 1}`,
              status: toJobStatus(job.status ?? job.result ?? job.nodeStatus ?? job.state),
            }));
            const inferStatus = (): PipelineListStatus => {
              if (jobs.length === 0) {
                return toPipelineStatus(
                  typeof stage.status === 'string'
                    ? stage.status
                    : (typeof stage.result === 'string' ? stage.result : (typeof stage.state === 'string' ? stage.state : undefined)),
                );
              }
              if (jobs.some((j) => j.status === 'running')) return 'running';
              if (jobs.some((j) => j.status === 'failed')) return 'failed';
              if (jobs.some((j) => j.status === 'pending')) return 'pending';
              if (jobs.every((j) => j.status === 'canceled')) return 'canceled';
              if (jobs.some((j) => j.status === 'success')) return 'success';
              return 'pending';
            };
            return { name, status: inferStatus(), jobs: jobs.length > 0 ? jobs : undefined };
          });

          const jobsCount = stages.reduce((acc, s) => acc + (s.jobs?.length ?? 0), 0);
          const triggeredBy =
            toText(
              detail.triggeredBy
              ?? detail.userNm
              ?? detail.userName
              ?? detail.authorName,
            )
            ?? item.triggeredBy;

          return {
            pipelineIid: item.iid,
            stages,
            jobsCount,
            triggeredBy,
            pipelineDetail: toRecord(detail),
            requiresVariableInput: shouldPromptPipelineVariableInput(toRecord(detail)),
            manualJobId: resolveManualJobPlayId(toRecord(detail)),
          };
        }),
      );

      const enrichedItems = items.map((item) => {
        const result = detailResults.find(
          (r) => r.status === 'fulfilled' && r.value.pipelineIid === item.iid,
        );
        if (result?.status !== 'fulfilled') return item;
        latestPipelineActionMetaByIid.set(item.iid, {
          requiresVariableInput: result.value.requiresVariableInput,
          manualJobId: result.value.manualJobId,
        });
        return {
          ...item,
          triggeredBy: result.value.triggeredBy,
          stages: result.value.stages,
          jobsCount: result.value.jobsCount > 0 ? result.value.jobsCount : item.jobsCount,
          pipelineDetail: result.value.pipelineDetail,
        };
      });

      const triggeredByNames = Array.from(
        new Set(
          enrichedItems
            .map((item) => item.triggeredBy?.trim())
            .filter(Boolean) as string[],
        ),
      );
      const avatarUrlByName = triggeredByNames.length > 0
        ? await resolveProfilesByUserNames(triggeredByNames, client)
        : new Map<string, ResolvedProfileEntry>();

      return enrichedItems.map((item) => ({
        ...item,
        triggeredByAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByName, item.triggeredBy),
      }));
    },
    onSelectPipeline: () => {
      // 파이프라인 상세 페이지 이동은 page.tsx에서 override
    },
    onShouldPromptRetryVariables: async (pipelineIid: string) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return false;
      }

      const projectId = resolvePipelineProjectId();
      const meta = await loadPipelineActionMeta(projectId, pipelineIid);
      return meta.requiresVariableInput;
    },
    onRetryPipeline: async (payload: PipelineRetryPayload) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = resolvePipelineProjectId();
      if (payload.variables !== undefined) {
        const meta = await loadPipelineActionMeta(projectId, payload.pipelineIid);
        if (!meta.manualJobId) {
          throw new Error('manual job id가 없어 수동 실행을 트리거할 수 없습니다.');
        }

        await postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay(getApiClient(), {
          pathParams: {
            projectId,
            jobId: meta.manualJobId,
          },
          body: toVariableEntries(payload.variables),
        });
        return;
      }

      const gitlabRunnerId = resolveGitlabRunnerId();
      await getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          pipelineId: payload.pipelineIid,
          projectId: String(projectId),
        },
      });
    },
    onCancelPipeline: async (pipelineIid: string) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = resolvePipelineProjectId();
      const gitlabRunnerId = resolveGitlabRunnerId();
      await getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          pipelineId: pipelineIid,
          projectId: String(projectId),
        },
      });
    },
  });
};
