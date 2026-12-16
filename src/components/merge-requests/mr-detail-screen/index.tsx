'use client';

import { useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  InfoCircleFilled,
  SettingOutlined,
} from '@/components/common/icons';
import { App, Button, Flex, Popover, Switch, Tabs, Typography, theme } from 'antd';
import BackButton from '@/components/common/back-button';
import MergeRequestStatusTag from '@/components/common/shi-tag/mr-status';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import { PROJECT_ROLE_PL, PROJECT_ROLE_PM } from '@/lib/constants/auth';
import CursorTooltip from '@/components/common/cursor-tooltip';
import { MergeRequestTitleContext } from './breadcrumb-context';
import { formatRelativeOrDate } from '@/lib/utils/date';
import { hasIdentity } from '@/lib/auth/user-identity';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import { resolveApprovalScope } from '@/lib/merge-requests/approval-scope';
import { getMrApproverHelpKey, isReleaseTransferMrTargetBranch } from '@/lib/merge-requests/approver-help-text';
import { resolveMrMergeEligibility } from '@/lib/merge-requests/mr-merge-eligibility';
import {
  getTaskMilestoneStatus,
} from '@/lib/merge-requests/task-milestone-status';
import type { MRDetailLoadPayload, MergeRequestDetailActions } from './actions';
import type {
  MRCreateTaskMilestoneDetail,
  MRCreateTaskOption,
} from '@/components/merge-requests/mr-create-screen/types';
import { ShiTagBranchPair } from '@/components/common/shi-tag/labels';
import type {
  MergeRequestApprovalScope,
  MergeRequestDetailData,
  MergeRequestLinkedMilestoneSummary,
  MergeRequestRejectedApprovalEntry,
  MergeRequestStatus,
  MergeRequestUser,
} from './types';
import type { PipelineListItem } from '@/components/pipelines/pipeline-list-screen/types';
import ChangesTab from './tabs/changes-tab';
import CommitsTab from './tabs/commits-tab';
import OverviewTab from './tabs/overview-tab';
import PipelinesTab from './tabs/pipelines-tab';
import type { MRCommitItem, MRDiffComment, MRDiffPreview, MRTabKey } from './tabs/types';
import { resolveProjectMrProjectId } from '@/lib/merge-requests/project-mr-project-id';
import { resolveMergeRequestPmsLinkContext } from '@/lib/merge-requests/mr-pms-info';
import { resolveRejectedApprovalActor } from '@/lib/merge-requests/mr-detail-rejection';
import { MR_DESCRIPTION_LIMIT, constrainMrTextLength, isMrTextOverLimit } from '@/lib/text-limit';
import styles from './mr-detail-screen.module.css';

const { Title, Text } = Typography;

export interface MRDetailScreenProps {
  data?: MergeRequestDetailData;
  actions: MergeRequestDetailActions;
  loadPayload?: MRDetailLoadPayload;
  activeTab?: MRTabKey;
  onTabChange?: (tab: MRTabKey) => void;
  initialScrollTarget?: 'activity';
  initialIsEditing?: boolean;
}

const ACTIVITY_SECTION_ID = 'mr-detail-activity-section';
const CONFLICT_GUIDE_CODE_LINES = [
  'Step 1. Fetch and check out the branch for this request',
  'git clone ${my-project}',
  'cd $my-project',
  'git checkout $my-source-branch',
  'git fetch',
  'git rebase $my-target-branch',
  '',
  'Step 2. Resolve conflict',
  'Edit the conflicting sections of the source files.',
  '',
  'Step 3. Push the result at the merge to GitLab',
  'git add .',
  'git commit -m "$message"',
  'git rebase --continue',
  'git push -force origin $my-source-branch',
] as const;

type MRDetailStyleVars = CSSProperties & {
  '--mr-detail-surface-bg'?: string;
  '--mr-detail-surface-muted'?: string;
  '--mr-detail-surface-subtle'?: string;
  '--mr-detail-surface-elevated'?: string;
  '--mr-detail-panel-header-emphasis-bg'?: string;
  '--mr-detail-panel-header-neutral-bg'?: string;
  '--mr-detail-panel-body-subtle-bg'?: string;
  '--mr-detail-control-bg'?: string;
  '--mr-detail-control-bg-hover'?: string;
  '--mr-detail-control-border'?: string;
  '--mr-detail-control-text'?: string;
  '--mr-detail-control-text-secondary'?: string;
  '--mr-detail-dropdown-bg'?: string;
  '--mr-detail-dropdown-border'?: string;
  '--mr-detail-dropdown-option-hover-bg'?: string;
  '--mr-detail-dropdown-option-selected-bg'?: string;
  '--mr-detail-border'?: string;
  '--mr-detail-border-secondary'?: string;
  '--mr-detail-link'?: string;
  '--mr-detail-link-hover'?: string;
  '--mr-detail-text'?: string;
  '--mr-detail-text-secondary'?: string;
  '--mr-detail-text-description'?: string;
  '--mr-detail-panel-meta-text'?: string;
  '--mr-detail-text-tertiary'?: string;
  '--mr-detail-primary'?: string;
  '--mr-detail-primary-bg'?: string;
  '--mr-detail-primary-hover-bg'?: string;
  '--mr-detail-success'?: string;
  '--mr-detail-success-bg'?: string;
  '--mr-detail-warning'?: string;
  '--mr-detail-warning-text'?: string;
  '--mr-detail-warning-bg'?: string;
  '--mr-detail-error'?: string;
  '--mr-detail-error-bg'?: string;
  '--mr-detail-code-inline-bg'?: string;
  '--mr-detail-code-block-bg'?: string;
  '--mr-detail-code-block-text'?: string;
  '--mr-detail-blockquote-bg'?: string;
  '--mr-detail-blockquote-border'?: string;
  '--mr-detail-blockquote-text'?: string;
  '--mr-detail-shadow'?: string;
};

const EMPTY_DETAIL_DATA: MergeRequestDetailData = {
  mr: {
    mrInfoSeq: 0,
    mergeRequestIid: '',
    envGrpNm: '',
    prjId: '',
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
    requester: undefined,
    rebase: false,
    rebaseInProgress: false,
    mergeStatus: undefined,
    mergeError: undefined,
    hasConflicts: false,
  },
  reviews: [],
  ui: {
    pipelineStatus: undefined,
    updatedAt: undefined,
    labels: [],
    stats: {
      commits: 0,
      filesChanged: 0,
      additions: 0,
      deletions: 0,
    },
    commits: [],
    diffPreviews: [],
    pluginKeys: [],
    pluginSettings: {},
    testApproveStatus: {
      ecams: false,
      rinoSec: false,
      itbpi: false,
    },
    mergeOptions: {
      deleteSourceBranchAfterMerge: false,
      squashCommits: false,
    },
    inlineDiffContextByThreadId: {},
    approvalSummary: {
      required: 0,
      approved: 0,
      processing: 0,
    },
    approverInfo: undefined,
    canCurrentUserApprove: false,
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
    linkedTicketSummary: undefined,
    linkedMilestoneSummary: undefined,
  },
};

const resolveRequester = (mr: MergeRequestDetailData['mr']): MergeRequestUser | null => {
  const name = mr.requester?.userNm ?? mr.mrRequesterNm ?? mr.mrRequesterId;
  if (!name) {
    return null;
  }
  return {
    id: mr.mrRequesterId ?? name,
    name,
    username: mr.mrRequesterId ?? undefined,
  };
};

const MR_STATUS_MAP: Record<string, MergeRequestStatus> = {
  o: 'open',
  open: 'open',
  m: 'merged',
  merged: 'merged',
  c: 'closed',
  closed: 'closed',
};

const normalizeMrStatus = (raw?: string | null): MergeRequestStatus => {
  if (!raw) return 'unknown';
  const status = MR_STATUS_MAP[raw.toLowerCase()];
  if (!status) {
    console.warn(`[normalizeMrStatus] Unknown mrStatus value: "${raw}"`);
  }
  return status ?? 'unknown';
};

const ACTIVITY_THREAD_ID_PREFIX = 'activity-thread-';
const ACTIVITY_REVIEW_ID_PREFIX = 'activity-review-';
const MANAGER_ROLE_CODES = new Set([PROJECT_ROLE_PM, PROJECT_ROLE_PL]);

const buildActivityThreadElementId = (threadId: number) =>
  `${ACTIVITY_THREAD_ID_PREFIX}${threadId}`;

const buildActivityReviewElementId = (threadId: number, reviewId: number) =>
  `${ACTIVITY_REVIEW_ID_PREFIX}${threadId}-${reviewId}`;

type TaskSelectOption = {
  value: string;
  label: string;
  kind: 'project' | 'task';
  projectId: number;
  searchText?: string;
};

const buildTaskOptionValue = (projectId: number, taskId: number) => `${String(projectId)}:${String(taskId)}`;

const parseTaskOptionValue = (value?: string) => {
  if (!value) {
    return null;
  }

  const [rawProjectId, rawTaskId] = value.split(':');
  const projectId = Number(rawProjectId);
  const taskId = Number(rawTaskId);

  if (!Number.isFinite(projectId) || projectId <= 0 || !Number.isFinite(taskId) || taskId <= 0) {
    return null;
  }

  return { projectId, taskId };
};

const toTaskMilestoneDetail = (
  summary?: MergeRequestLinkedMilestoneSummary,
): MRCreateTaskMilestoneDetail | undefined => {
  if (!summary) {
    return undefined;
  }

  return {
    milestoneId: Number(summary.id),
    name: summary.name,
    status: summary.status,
    progressPercent: summary.progressPercent,
    startDate: summary.startDate,
    endDate: summary.endDate,
    overdueDays: summary.overdueDays,
  };
};

const toLinkedMilestoneSummary = (
  milestone?: MRCreateTaskMilestoneDetail,
): MergeRequestLinkedMilestoneSummary | undefined => {
  if (!milestone) {
    return undefined;
  }

  return {
    id: String(milestone.milestoneId),
    name: milestone.name,
    status: getTaskMilestoneStatus({
      progressPercent: milestone.progressPercent,
      endDate: milestone.endDate,
    }),
    progressPercent: milestone.progressPercent,
    startDate: milestone.startDate,
    endDate: milestone.endDate,
  };
};

const resolveTaskProjectCode = (task?: MRCreateTaskOption) => {
  if (!task) {
    return undefined;
  }

  const normalizedTaskCode = task.taskCode?.trim();
  if (!normalizedTaskCode) {
    return undefined;
  }

  const suffix = `-${String(task.taskId)}`;
  if (normalizedTaskCode.endsWith(suffix)) {
    return normalizedTaskCode.slice(0, -suffix.length);
  }

  return normalizedTaskCode;
};

type MRDetailEditSnapshotPayload = {
  description: string;
  approverIds: string[];
  issueId?: string;
  milestoneId?: string;
  deleteSourceBranchAfterMerge: boolean;
  pluginSettings: Record<string, boolean>;
};

const toMrDetailEditSnapshot = ({
  description,
  approverIds,
  issueId,
  milestoneId,
  deleteSourceBranchAfterMerge,
  pluginSettings,
}: MRDetailEditSnapshotPayload) => JSON.stringify({
  description,
  approverIds: [...approverIds].sort(),
  issueId,
  milestoneId,
  deleteSourceBranchAfterMerge,
  pluginSettings: Object.entries(pluginSettings).sort(([left], [right]) => left.localeCompare(right)),
});

type ApprovalPanelState = 'pending' | 'approvedBeforeMerge' | 'approvedAfterMerge' | 'rejected';

type ApprovalEntryView = {
  key: string;
  name: string;
  avatarUrl?: string;
  state: 'pending' | 'approved' | 'rejected';
  isCurrentUser: boolean;
  actionKind?: 'notify' | 'rejectReason';
};

const formatUserLabel = (user: MergeRequestUser) => {
  if (user.username) {
    return `${user.name} (@${user.username})`;
  }
  return user.name;
};

const ACTIVITY_MODIFIED_EVENT_TOKENS = [
  'UPDATED',
  'EDITED',
  'CHANGED',
  'REOPENED',
  'RESTARTED',
  'PUSHED',
  'REBASED',
  'SYNCHRONIZED',
];

type ActivityThread = MergeRequestDetailData['ui']['threads'][number];

type ActiveReviewEditState = {
  threadId: number;
  reviewId: number;
  reviewType: string;
  position?: ActivityThread['reviews'][number]['reviewText']['position'];
};

const normalizeActivityToken = (value?: string | null) => {
  if (!value) {
    return '';
  }
  return value.trim().toUpperCase().replace(/[\s-]+/g, '_');
};

const latestActivityReview = (thread: ActivityThread) =>
  thread.reviews[thread.reviews.length - 1];

const isJikirinoActivityThread = (thread: ActivityThread) => {
  const latestReview = latestActivityReview(thread);
  const eventCode = normalizeActivityToken(latestReview?.reviewText?.type);
  const userId = normalizeActivityToken(latestReview?.userId);
  const userName = normalizeActivityToken(latestReview?.userNm);
  const comment = normalizeActivityToken(latestReview?.reviewText?.comment);
  return (
    eventCode.includes('SECURITY')
    || eventCode.includes('RINO')
    || userId.includes('RINO')
    || userName.includes('JIKIRINO')
    || userName.includes('지키리노'.toUpperCase())
    || comment.includes('JIKIRINO')
    || comment.includes('지키리노'.toUpperCase())
  );
};

const isSpecificCodeCommentThread = (thread: ActivityThread) => {
  const latestReview = latestActivityReview(thread);
  const eventCode = normalizeActivityToken(latestReview?.reviewText?.type);
  return (
    eventCode.includes('DIFF_COMMENT')
    || Boolean(thread.position?.newPath || thread.position?.oldPath)
  );
};

const isProjectMemberCommentThread = (thread: ActivityThread) => {
  const latestReview = latestActivityReview(thread);
  const eventCode = normalizeActivityToken(latestReview?.reviewText?.type);
  if (!eventCode.includes('COMMENT')) {
    return false;
  }
  if (isSpecificCodeCommentThread(thread)) {
    return false;
  }
  return !isJikirinoActivityThread(thread);
};

const isAuthorApproverActivityThread = (thread: ActivityThread) => {
  const latestReview = latestActivityReview(thread);
  const eventCode = normalizeActivityToken(latestReview?.reviewText?.type);
  return (
    eventCode.startsWith('MR_')
    || eventCode.includes('APPROVAL')
    || eventCode.includes('MERGE')
    || eventCode.includes('REBASE')
    || eventCode.includes('CONFLICT')
  );
};

const isModifiedActivityThread = (thread: ActivityThread) => {
  const latestReview = latestActivityReview(thread);
  const eventCode = normalizeActivityToken(latestReview?.reviewText?.type);
  return ACTIVITY_MODIFIED_EVENT_TOKENS.some((token) => eventCode.includes(token));
};

const matchesActivityFilter = (thread: ActivityThread, filterValue: string) => {
  if (filterValue === 'authorApprover') {
    return isAuthorApproverActivityThread(thread);
  }
  if (filterValue === 'projectMemberComment') {
    return isProjectMemberCommentThread(thread);
  }
  if (filterValue === 'jikirinoComment') {
    return isJikirinoActivityThread(thread);
  }
  if (filterValue === 'specificCodeComment') {
    return isSpecificCodeCommentThread(thread);
  }
  if (filterValue === 'modified') {
    return isModifiedActivityThread(thread);
  }
  return false;
};

export default function MRDetailScreen({
  data,
  actions,
  loadPayload,
  activeTab,
  onTabChange,
  initialScrollTarget,
  initialIsEditing = false,
}: MRDetailScreenProps) {
  const t = useTranslations('mr');
  const tCreate = useTranslations('mergeRequests.mrCreateScreen');
  const tCommon = useTranslations('common');
  const { token } = theme.useToken();
  const { message } = App.useApp();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hasAppliedInitialScrollRef = useRef(false);
  const loadDetail = actions.onLoadDetail;
  const [loadedData, setLoadedData] = useState<MergeRequestDetailData | null>(data ?? null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(
    Boolean(!data && loadPayload && loadDetail),
  );
  const [hasLoadError, setHasLoadError] = useState(false);
  const [internalActiveTab, setInternalActiveTab] = useState<MRTabKey>(activeTab ?? 'overview');
  const [draft, setDraft] = useState('');
  const [activeThreadId, setActiveThreadId] = useState<number | null>(null);
  const [activeReviewEdit, setActiveReviewEdit] = useState<ActiveReviewEditState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [isRebasing, setIsRebasing] = useState(false);
  const [deleteSourceBranchAfterMerge, setDeleteSourceBranchAfterMerge] = useState(false);
  const [squashCommits, setSquashCommits] = useState(false);
  const resolvedData = loadedData ?? data ?? EMPTY_DETAIL_DATA;
  const setMrTitle = useContext(MergeRequestTitleContext);
  useEffect(() => {
    setMrTitle?.(resolvedData.mr.mrTitle ?? '');
    return () => setMrTitle?.('');
  }, [setMrTitle, resolvedData.mr.mrTitle]);

  const initialHasCurrentUserApproved = resolvedData.ui.hasCurrentUserApproved ?? false;
  const [approvedByCurrentUser, setApprovedByCurrentUser] = useState(
    initialHasCurrentUserApproved,
  );
  const [isEditing, setIsEditing] = useState(initialIsEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState(resolvedData.mr.mrDesc ?? '');
  const [reviewerSelection, setReviewerSelection] = useState<string[]>([]);
  const [taskValue, setTaskValue] = useState<string | undefined>(undefined);
  const [taskSelectOpen, setTaskSelectOpen] = useState(false);
  const [taskSearchText, setTaskSearchText] = useState('');
  const [activeTaskProjectId, setActiveTaskProjectId] = useState<number | undefined>(undefined);
  const [searchedTaskProjectOptions, setSearchedTaskProjectOptions] = useState<TaskSelectOption[]>([]);
  const [searchedTaskOptions, setSearchedTaskOptions] = useState<MRCreateTaskOption[]>([]);
  const [selectedTaskProjectOption, setSelectedTaskProjectOption] = useState<TaskSelectOption | undefined>(undefined);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState<MRCreateTaskOption | undefined>(undefined);
  const [selectedTaskMilestone, setSelectedTaskMilestone] = useState<MRCreateTaskMilestoneDetail | undefined>(undefined);
  const [isTaskSearchLoading, setIsTaskSearchLoading] = useState(false);
  const [pluginSettings, setPluginSettings] = useState<Record<string, boolean>>({});
  const [selectedActivityFilters, setSelectedActivityFilters] = useState<string[]>([]);
  const [pipelineItems, setPipelineItems] = useState<PipelineListItem[]>([]);
  const [isPipelineLoading, setIsPipelineLoading] = useState(false);
  const [hasPipelineError, setHasPipelineError] = useState(false);
  const [isPipelineLoaded, setIsPipelineLoaded] = useState(false);
  const [isSettingsPopoverOpen, setIsSettingsPopoverOpen] = useState(false);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(true);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const [reviewComposerFocusSignal, setReviewComposerFocusSignal] = useState<number | undefined>(undefined);
  const [showApprovalComposerPrompt, setShowApprovalComposerPrompt] = useState(false);
  const [isConflictGuideOpen, setIsConflictGuideOpen] = useState(false);
  const [isRejectReasonOpen, setIsRejectReasonOpen] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const allowNavigationRef = useRef(false);
  const leaveConfirmActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);

  const resolvedPluginSettings = useMemo(() => {
    if (resolvedData.ui.pluginSettings && Object.keys(resolvedData.ui.pluginSettings).length > 0) {
      return resolvedData.ui.pluginSettings;
    }
    const fallbackKeys = resolvedData.ui.pluginKeys ?? [];
    return Object.fromEntries(fallbackKeys.map((pluginKey) => [pluginKey, true]));
  }, [resolvedData.ui.pluginKeys, resolvedData.ui.pluginSettings]);
  const pmsInfo = (resolvedData.mr as unknown as {
    pmsInfo?: {
      issuId?: string;
      milestone?: string;
      pmsId?: number;
      pmsCode?: string;
      taskId?: number;
      milestoneId?: number;
    };
  }).pmsInfo;
  const initialTaskContext = resolveMergeRequestPmsLinkContext(pmsInfo);
  const initialTaskValue = initialTaskContext.pmsId && initialTaskContext.taskId
    ? buildTaskOptionValue(initialTaskContext.pmsId, initialTaskContext.taskId)
    : undefined;
  const initialIssueId = pmsInfo?.issuId ?? (initialTaskContext.taskId ? String(initialTaskContext.taskId) : undefined);
  const initialMilestoneId = pmsInfo?.milestone ?? (initialTaskContext.milestoneId ? String(initialTaskContext.milestoneId) : undefined);
  const currentApproverIds = useMemo(
    () => (resolvedData.ui.approverInfo?.mrApproveUsers ?? []).map((user) => user.userId).filter(Boolean),
    [resolvedData.ui.approverInfo?.mrApproveUsers],
  );

  const detailStyleVars = useMemo<MRDetailStyleVars>(() => ({
    '--mr-detail-surface-bg': token.colorBgContainer,
    '--mr-detail-surface-muted': token.colorFillAlter ?? token.colorBgLayout,
    '--mr-detail-surface-subtle': token.colorBgElevated ?? token.colorBgContainer,
    '--mr-detail-surface-elevated': token.colorBgElevated ?? token.colorBgContainer,
    '--mr-detail-panel-header-emphasis-bg': token.colorPrimaryBg,
    '--mr-detail-panel-header-neutral-bg': token.colorFillAlter ?? token.colorBgLayout,
    '--mr-detail-panel-body-subtle-bg': token.colorBgBase ?? token.colorWhite ?? token.colorBgContainer,
    '--mr-detail-control-bg': token.colorBgContainer,
    '--mr-detail-control-bg-hover': token.controlItemBgHover ?? token.colorFillSecondary ?? token.colorFillAlter,
    '--mr-detail-control-border': token.colorBorderSecondary ?? token.colorBorder,
    '--mr-detail-control-text': token.colorText,
    '--mr-detail-control-text-secondary': token.colorTextSecondary,
    '--mr-detail-dropdown-bg': token.colorBgElevated ?? token.colorBgContainer,
    '--mr-detail-dropdown-border': token.colorBorderSecondary ?? token.colorBorder,
    '--mr-detail-dropdown-option-hover-bg': token.controlItemBgHover ?? token.colorFillAlter,
    '--mr-detail-dropdown-option-selected-bg': token.controlItemBgActive ?? token.colorPrimaryBg,
    '--mr-detail-border': token.colorBorder,
    '--mr-detail-border-secondary': token.colorBorderSecondary ?? token.colorBorder,
    '--mr-detail-link': token.colorLink,
    '--mr-detail-link-hover': token.colorLinkHover,
    '--mr-detail-text': token.colorText,
    '--mr-detail-text-secondary': token.colorTextSecondary,
    '--mr-detail-text-description': token.colorTextDescription ?? token.colorTextSecondary,
    '--mr-detail-panel-meta-text': token.colorTextDescription ?? token.colorTextSecondary,
    '--mr-detail-text-tertiary': token.colorTextTertiary ?? token.colorTextSecondary,
    '--mr-detail-primary': token.colorPrimary,
    '--mr-detail-primary-bg': token.colorPrimaryBg,
    '--mr-detail-primary-hover-bg': token.colorPrimaryBgHover ?? token.colorPrimaryBg,
    '--mr-detail-success': token.colorSuccess,
    '--mr-detail-success-bg': token.colorSuccessBg ?? token.colorPrimaryBg,
    '--mr-detail-warning': token.colorWarning,
    '--mr-detail-warning-text': token.colorWarningText ?? token.colorWarning,
    '--mr-detail-warning-bg': token.colorWarningBg ?? token.colorFillAlter,
    '--mr-detail-error': token.colorError,
    '--mr-detail-error-bg': token.colorErrorBg ?? token.colorFillAlter,
    '--mr-detail-code-inline-bg': token.colorFillSecondary,
    '--mr-detail-code-block-bg': token.colorBgElevated ?? token.colorBgContainer,
    '--mr-detail-code-block-text': token.colorText,
    '--mr-detail-blockquote-bg': token.colorFillAlter ?? token.colorBgLayout,
    '--mr-detail-blockquote-border': token.colorBorderSecondary ?? token.colorBorder,
    '--mr-detail-blockquote-text': token.colorTextSecondary,
    '--mr-detail-shadow': token.boxShadowSecondary,
  }), [token]);

  const getEditPopupContainer = useCallback((triggerNode: HTMLElement) => {
    return triggerNode.parentElement ?? triggerNode.ownerDocument?.body ?? document.body;
  }, []);

  useEffect(() => {
    if (!data) {
      return;
    }
    setLoadedData(data);
    setHasLoadError(false);
    setIsLoadingDetail(false);
  }, [data]);

  useEffect(() => {
    if (!activeTab) {
      return;
    }
    setInternalActiveTab(activeTab);
  }, [activeTab]);

  const handleTabChange = useCallback((nextTab: MRTabKey) => {
    if (internalActiveTab === nextTab) {
      return;
    }

    setInternalActiveTab(nextTab);
    onTabChange?.(nextTab);
  }, [internalActiveTab, onTabChange]);

  useEffect(() => {
    setIsEditing(initialIsEditing);
  }, [initialIsEditing]);

  useEffect(() => {
    hasAppliedInitialScrollRef.current = false;
  }, [initialScrollTarget, loadPayload?.mrInfoSeq, loadPayload?.requestId]);

  useEffect(() => {
    if (data || !loadDetail || !loadPayload) {
      return;
    }

    let canceled = false;
    setIsLoadingDetail(true);
    setHasLoadError(false);

    loadDetail(loadPayload, {
      onUpdate: (nextData) => {
        if (canceled) return;
        setLoadedData(nextData);
      },
      onComplete: (nextData) => {
        if (canceled) return;
        setLoadedData(nextData);
      },
    })
      .then((nextData) => {
        if (canceled || !nextData) return;
        setLoadedData(nextData);
      })
      .catch(() => {
        if (canceled) return;
        setHasLoadError(true);
      })
      .finally(() => {
        if (canceled) return;
        setIsLoadingDetail(false);
      });

    return () => {
      canceled = true;
    };
  }, [data, loadDetail, loadPayload]);

  useEffect(() => {
    if (initialScrollTarget !== 'activity') {
      return;
    }
    if (hasAppliedInitialScrollRef.current) {
      return;
    }
    if (internalActiveTab !== 'overview') {
      handleTabChange('overview');
    }
  }, [handleTabChange, initialScrollTarget, internalActiveTab]);

  useEffect(() => {
    if (initialScrollTarget !== 'activity') {
      return;
    }
    if (hasAppliedInitialScrollRef.current || isLoadingDetail || isEditing || internalActiveTab !== 'overview') {
      return;
    }

    const animationFrameId = window.requestAnimationFrame(() => {
      const target = document.getElementById(ACTIVITY_SECTION_ID);
      if (!target) {
        return;
      }

      hasAppliedInitialScrollRef.current = true;
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [initialScrollTarget, internalActiveTab, isEditing, isLoadingDetail, resolvedData.mr.mrInfoSeq]);

  useEffect(() => {
    setPipelineItems([]);
    setHasPipelineError(false);
    setIsPipelineLoaded(false);
  }, [loadPayload?.mrInfoSeq, loadPayload?.requestId, resolvedData.ui.pipelineQuerySha]);

  const loadPipelines = useCallback(async () => {
    const projectId = resolveProjectMrProjectId({
      routeProjectId: loadPayload?.projectId,
      mrProjectId: resolvedData.mr.prjId,
    });
    const pipelineQuerySha = resolvedData.ui.pipelineQuerySha?.trim();
    if (!actions.onLoadPipelines || !projectId || projectId <= 0 || !pipelineQuerySha) {
      return;
    }

    setIsPipelineLoading(true);
    setHasPipelineError(false);
    try {
      const items = await actions.onLoadPipelines({ projectId, sha: pipelineQuerySha });
      setPipelineItems(items);
      setIsPipelineLoaded(true);
    } catch {
      setHasPipelineError(true);
    } finally {
      setIsPipelineLoading(false);
    }
  }, [actions, loadPayload?.projectId, resolvedData.mr.prjId, resolvedData.ui.pipelineQuerySha]);

  useEffect(() => {
    if ((internalActiveTab !== 'pipelines' && internalActiveTab !== 'overview') || isPipelineLoaded || isPipelineLoading) {
      return;
    }
    void loadPipelines();
  }, [internalActiveTab, isPipelineLoaded, isPipelineLoading, loadPipelines]);

  const handleRetryLoadPipelines = () => {
    setIsPipelineLoaded(false);
    void loadPipelines();
  };

  const handleSelectPipeline = (pipelineIid: string, branchName?: string) => {
    const normalizedBranchName = branchName?.trim();
    const fallbackSourceBranch = sourceBranch?.trim();
    const resolvedBranchName = normalizedBranchName && normalizedBranchName !== '-'
      ? normalizedBranchName
      : fallbackSourceBranch && fallbackSourceBranch !== '-'
        ? fallbackSourceBranch
        : undefined;

    actions.onSelectPipeline?.(pipelineIid, resolvedBranchName);
  };

  const handleViewSecurityResult = () => {
    const branch = sourceBranch && sourceBranch !== '-' ? sourceBranch : 'dev';
    const deployCode = resolvedData.mr.mrInfoSeq && resolvedData.mr.mrInfoSeq > 0
      ? String(resolvedData.mr.mrInfoSeq)
      : loadPayload?.mrInfoSeq && loadPayload.mrInfoSeq > 0
        ? String(loadPayload.mrInfoSeq)
        : undefined;
    actions.onViewSecurityResult?.({
      scanType: 'sast',
      branch,
      deployCode,
    });
  };

  const handleRetryLoadDetail = async () => {
    if (!loadDetail || !loadPayload || isLoadingDetail) {
      return;
    }

    setIsLoadingDetail(true);
    setHasLoadError(false);
    try {
      const nextData = await loadDetail(loadPayload, {
        onUpdate: setLoadedData,
        onComplete: setLoadedData,
      });
      if (nextData) {
        setLoadedData(nextData);
      }
    } catch {
      setHasLoadError(true);
    } finally {
      setIsLoadingDetail(false);
    }
  };
  const refreshDetailAfterMutation = useCallback(
    async (options?: { delayMs?: number }) => {
      if (options?.delayMs && options.delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, options.delayMs));
      }

      if (!loadDetail || !loadPayload) {
        window.location.reload();
        return;
      }

      try {
        const nextData = await loadDetail(loadPayload, {
          onUpdate: setLoadedData,
          onComplete: setLoadedData,
          preserveCurrentData: loadedData ?? data,
        });
        if (nextData) {
          setLoadedData(nextData);
        }
      } catch {
        window.location.reload();
      }
    },
    [data, loadDetail, loadPayload, loadedData],
  );

  const scrollToActivityTarget = useCallback(
    (entry?: Pick<MergeRequestRejectedApprovalEntry, 'threadId' | 'reviewId'>) => {
      if (internalActiveTab !== 'overview') {
        handleTabChange('overview');
      }

      const scrollToResolvedTarget = (attempt = 0) => {
        const sectionTarget = document.getElementById(ACTIVITY_SECTION_ID);
        const reviewTarget = entry
          ? (
            document.getElementById(buildActivityReviewElementId(entry.threadId, entry.reviewId))
            ?? document.getElementById(buildActivityThreadElementId(entry.threadId))
          )
          : null;
        const target = reviewTarget ?? sectionTarget;

        if (!target && attempt < 10) {
          window.setTimeout(() => {
            scrollToResolvedTarget(attempt + 1);
          }, 80);
          return;
        }

        target?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      };

      window.requestAnimationFrame(() => {
        const sectionTarget = document.getElementById(ACTIVITY_SECTION_ID);
        sectionTarget?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        scrollToResolvedTarget();
      });
    },
    [handleTabChange, internalActiveTab],
  );

  const normalizedStatus = normalizeMrStatus(resolvedData.mr.mrStatus);
  const isOpen = normalizedStatus === 'open';
  const isClosed = normalizedStatus === 'closed';
  const canCloseMr = isOpen;
  const isMerged = normalizedStatus === 'merged';
  const canCurrentUserMerge = resolvedData.ui.canCurrentUserMerge ?? false;
  const requiresRinoSecApproval = Boolean(resolvedData.ui.pluginSettings?.rinoSec);

  const requester = resolveRequester(resolvedData.mr);
  const mrRaw = resolvedData.mr as Record<string, unknown>;
  const reviewers = resolvedData.ui.reviewers ?? [];
  const selectOptions = reviewers.map((user) => ({
    label: formatUserLabel(user),
    value: user.id,
  }));
  const activityFilterOptions = [
    { label: t('detail.activityAuthorApprover'), value: 'authorApprover' },
    { label: t('detail.activityProjectMemberComment'), value: 'projectMemberComment' },
    { label: t('detail.activityJikirinoComment'), value: 'jikirinoComment' },
    { label: t('detail.activitySpecificCodeComment'), value: 'specificCodeComment' },
    { label: t('detail.activityModified'), value: 'modified' },
  ];
  const areAllActivityFiltersSelected = selectedActivityFilters.length === activityFilterOptions.length;
  const isAllOrNoneActivitySelected =
    selectedActivityFilters.length === 0 || areAllActivityFiltersSelected;
  const activitySummaryLabel = isAllOrNoneActivitySelected
    ? t('detail.activityAll')
    : t('detail.activityPartial');
  const activityBulkActionLabel = areAllActivityFiltersSelected
    ? t('detail.activitySelectNone')
    : t('detail.activitySelectAll');

  const toggleActivityFilter = (value: string) => {
    setSelectedActivityFilters((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  };

  const toggleAllActivityFilters = () => {
    setSelectedActivityFilters(
      areAllActivityFiltersSelected ? [] : activityFilterOptions.map((option) => option.value),
    );
  };
  const filteredActivityThreads = useMemo(() => {
    const sourceThreads = resolvedData.ui.threads ?? [];
    if (isAllOrNoneActivitySelected) {
      return sourceThreads;
    }
    const selectedFilterSet = new Set(selectedActivityFilters);
    return sourceThreads.filter((thread) => {
      for (const filterValue of selectedFilterSet) {
        if (matchesActivityFilter(thread, filterValue)) {
          return true;
        }
      }
      return false;
    });
  }, [
    isAllOrNoneActivitySelected,
    resolvedData.ui.threads,
    selectedActivityFilters,
  ]);

  const sourceBranch = resolvedData.mr.sourceBranchNm ?? '-';
  const targetBranch = resolvedData.mr.targetBranchNm ?? '-';
  const commitItems: MRCommitItem[] = resolvedData.ui.commits ?? [];
  const apiDiffPreviews = useMemo(
    () => resolvedData.ui.diffPreviews ?? [],
    [resolvedData.ui.diffPreviews],
  );
  const pluginKeys = useMemo(
    () =>
      Object.entries(pluginSettings)
        .filter(([, enabled]) => enabled)
        .map(([pluginKey]) => pluginKey),
    [pluginSettings],
  );
  const fallbackSelectedTaskDetail = useMemo<MRCreateTaskOption | undefined>(() => {
    const parsedTaskValue = parseTaskOptionValue(initialTaskValue);
    if (!parsedTaskValue) {
      return undefined;
    }

    const resolvedTaskValue = initialTaskValue
      ?? buildTaskOptionValue(parsedTaskValue.projectId, parsedTaskValue.taskId);

    const fallbackLabel =
      resolvedData.ui.linkedTicketSummary?.label
      ?? initialIssueId
      ?? `Task ${String(parsedTaskValue.taskId)}`;

    return {
      value: resolvedTaskValue,
      label: fallbackLabel,
      taskCode: fallbackLabel,
      taskId: parsedTaskValue.taskId,
      projectId: parsedTaskValue.projectId,
      projectLabel: pmsInfo?.pmsCode?.trim() || `PMS-${String(parsedTaskValue.projectId)}`,
      milestone: toTaskMilestoneDetail(resolvedData.ui.linkedMilestoneSummary),
    };
  }, [initialIssueId, initialTaskValue, pmsInfo?.pmsCode, resolvedData.ui.linkedMilestoneSummary, resolvedData.ui.linkedTicketSummary?.label]);
  const mergedTaskOptions = useMemo(
    () => Array.from(
      new Map(
        [
          ...(selectedTaskDetail ? [selectedTaskDetail] : []),
          ...searchedTaskOptions,
        ].map((task) => [task.value, task] as const),
      ).values(),
    ),
    [searchedTaskOptions, selectedTaskDetail],
  );
  const selectedTask = useMemo(
    () => mergedTaskOptions.find((task) => task.value === taskValue)
      ?? (taskValue === initialTaskValue ? fallbackSelectedTaskDetail : undefined),
    [fallbackSelectedTaskDetail, initialTaskValue, mergedTaskOptions, taskValue],
  );
  const taskProjectOptions = useMemo<TaskSelectOption[]>(
    () => searchedTaskProjectOptions,
    [searchedTaskProjectOptions],
  );
  const taskOptionsByProject = useMemo(
    () => new Map(
      searchedTaskOptions.reduce<Array<[number, TaskSelectOption[]]>>((entries, task) => {
        const lastEntry = entries.find((entry) => entry[0] === task.projectId);
        const option = {
          value: `task:${task.value}`,
          label: task.label,
          kind: 'task' as const,
          projectId: task.projectId,
          searchText: task.searchText,
        };
        if (lastEntry) {
          lastEntry[1].push(option);
          return entries;
        }

        entries.push([task.projectId, [option]]);
        return entries;
      }, []),
    ),
    [searchedTaskOptions],
  );
  const visibleTaskSelectOptions = useMemo<TaskSelectOption[]>(() => {
    const normalizedSearchText = taskSearchText.trim().toLowerCase();

    if (normalizedSearchText) {
      if (typeof activeTaskProjectId === 'number') {
        return searchedTaskOptions.map((task) => ({
          value: `task:${task.value}`,
          label: task.label,
          kind: 'task' as const,
          projectId: task.projectId,
          searchText: task.searchText,
        }));
      }

      return searchedTaskProjectOptions;
    }

    if (typeof activeTaskProjectId === 'number') {
      return taskOptionsByProject.get(activeTaskProjectId) ?? [];
    }

    return taskProjectOptions;
  }, [
    activeTaskProjectId,
    searchedTaskOptions,
    searchedTaskProjectOptions,
    taskOptionsByProject,
    taskProjectOptions,
    taskSearchText,
  ]);
  const taskSelectValues = useMemo(() => {
    if (selectedTask) {
      return [`task:${selectedTask.value}`];
    }

    if (typeof activeTaskProjectId === 'number') {
      return [`project:${String(activeTaskProjectId)}`];
    }

    return [];
  }, [activeTaskProjectId, selectedTask]);
  const taskSelectTagLabels = useMemo(() => new Map(
    [
      ...(selectedTaskProjectOption ? [selectedTaskProjectOption] : []),
      ...taskProjectOptions,
      ...mergedTaskOptions.map((task) => ({
        value: `task:${task.value}`,
        label: task.label,
      })),
    ].map((option) => [String(option.value), option.label] as const),
  ), [mergedTaskOptions, selectedTaskProjectOption, taskProjectOptions]);
  const taskSelectPopupTitle = typeof activeTaskProjectId === 'number'
    ? tCreate('ticket.popupTitle.ticket')
    : tCreate('ticket.popupTitle.project');
  const selectedIssueId = useMemo(() => {
    if (!taskValue) {
      return undefined;
    }

    if (taskValue === initialTaskValue) {
      return initialIssueId ?? String(parseTaskOptionValue(taskValue)?.taskId ?? '');
    }

    return String(parseTaskOptionValue(taskValue)?.taskId ?? '');
  }, [initialIssueId, initialTaskValue, taskValue]);
  const selectedMilestoneId = taskValue === initialTaskValue
    ? initialMilestoneId ?? (selectedTaskMilestone ? String(selectedTaskMilestone.milestoneId) : undefined)
    : selectedTaskMilestone
      ? String(selectedTaskMilestone.milestoneId)
      : undefined;
  const linkedTicketSummary = selectedIssueId
    ? {
        id: selectedIssueId,
        label:
          selectedTask?.label
          ?? resolvedData.ui.linkedTicketSummary?.label
          ?? selectedIssueId,
        statusLabel: taskValue === initialTaskValue ? resolvedData.ui.linkedTicketSummary?.statusLabel : undefined,
      }
    : undefined;
  const linkedMilestoneSummary = selectedTaskMilestone
    ? toLinkedMilestoneSummary(selectedTaskMilestone)
    : taskValue === initialTaskValue
      ? resolvedData.ui.linkedMilestoneSummary
      : undefined;
  const selectedTaskPmsInfo = useMemo(() => {
    const parsedTaskValue = parseTaskOptionValue(taskValue);
    if (!parsedTaskValue) {
      return undefined;
    }

    const projectCode = resolveTaskProjectCode(selectedTask);

    return {
      ...(selectedIssueId ? { issuId: selectedIssueId } : {}),
      ...(selectedMilestoneId ? { milestone: selectedMilestoneId } : {}),
      pmsId: parsedTaskValue.projectId,
      ...(projectCode ? { pmsCode: projectCode } : {}),
      taskId: parsedTaskValue.taskId,
      ...(selectedTaskMilestone ? { milestoneId: selectedTaskMilestone.milestoneId } : {}),
    };
  }, [selectedIssueId, selectedMilestoneId, selectedTask, selectedTaskMilestone, taskValue]);

  useEffect(() => {
    setApprovedByCurrentUser(resolvedData.ui.hasCurrentUserApproved ?? false);
    setDescriptionDraft(resolvedData.mr.mrDesc ?? '');
    setReviewerSelection(currentApproverIds);
    setDeleteSourceBranchAfterMerge(
      resolvedData.ui.mergeOptions?.deleteSourceBranchAfterMerge ?? false,
    );
    setSquashCommits(
      resolvedData.ui.mergeOptions?.squashCommits ?? false,
    );
    setTaskValue(initialTaskValue);
    setTaskSelectOpen(false);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setSelectedTaskProjectOption(undefined);
    setSelectedTaskDetail(fallbackSelectedTaskDetail);
    setSelectedTaskMilestone(
      fallbackSelectedTaskDetail?.milestone ?? toTaskMilestoneDetail(resolvedData.ui.linkedMilestoneSummary),
    );
    setIsTaskSearchLoading(false);
    setPluginSettings(resolvedPluginSettings);
  }, [
    currentApproverIds,
    fallbackSelectedTaskDetail,
    initialTaskValue,
    resolvedData.mr.mrDesc,
    resolvedData.mr.mrInfoSeq,
    resolvedData.ui.hasCurrentUserApproved,
    resolvedData.ui.linkedMilestoneSummary,
    resolvedData.ui.mergeOptions?.deleteSourceBranchAfterMerge,
    resolvedData.ui.mergeOptions?.squashCommits,
    resolvedData.mr,
    resolvedPluginSettings,
  ]);
  const initialEditSnapshot = useMemo(() => toMrDetailEditSnapshot({
    description: resolvedData.mr.mrDesc ?? '',
    approverIds: currentApproverIds,
    issueId: initialIssueId,
    milestoneId: initialMilestoneId,
    deleteSourceBranchAfterMerge: resolvedData.ui.mergeOptions?.deleteSourceBranchAfterMerge ?? false,
    pluginSettings: resolvedPluginSettings,
  }), [
    currentApproverIds,
    initialIssueId,
    initialMilestoneId,
    resolvedData.mr.mrDesc,
    resolvedData.ui.mergeOptions?.deleteSourceBranchAfterMerge,
    resolvedPluginSettings,
  ]);
  const currentEditSnapshot = useMemo(() => toMrDetailEditSnapshot({
    description: descriptionDraft,
    approverIds: reviewerSelection,
    issueId: selectedIssueId,
    milestoneId: selectedMilestoneId,
    deleteSourceBranchAfterMerge,
    pluginSettings,
  }), [
    deleteSourceBranchAfterMerge,
    descriptionDraft,
    pluginSettings,
    reviewerSelection,
    selectedIssueId,
    selectedMilestoneId,
  ]);
  const isEditDirty = isEditing && currentEditSnapshot !== initialEditSnapshot;
  const hasUnsavedChanges = useCallback(() => isEditDirty, [isEditDirty]);

  useEffect(() => {
    if (!taskValue) {
      setSelectedTaskDetail(undefined);
      setSelectedTaskMilestone(undefined);
      return;
    }

    const matchedTask = mergedTaskOptions.find((task) => task.value === taskValue)
      ?? (taskValue === initialTaskValue ? fallbackSelectedTaskDetail : undefined);
    if (!matchedTask) {
      return;
    }

    setSelectedTaskDetail(matchedTask);
    if (matchedTask.milestone) {
      setSelectedTaskMilestone(matchedTask.milestone);
    }
  }, [fallbackSelectedTaskDetail, initialTaskValue, mergedTaskOptions, taskValue]);

  useEffect(() => {
    const onResolveTaskMilestone = actions.onResolveTaskMilestone;

    if (!taskValue || !onResolveTaskMilestone) {
      return;
    }

    if (taskValue === initialTaskValue && selectedTaskMilestone) {
      return;
    }

    let canceled = false;

    onResolveTaskMilestone(taskValue)
      .then((milestone) => {
        if (canceled) {
          return;
        }

        setSelectedTaskMilestone(milestone ?? undefined);
      })
      .catch(() => {
        if (canceled) {
          return;
        }
      });

    return () => {
      canceled = true;
    };
  }, [actions.onResolveTaskMilestone, initialTaskValue, selectedTaskMilestone, taskValue]);

  const handleTaskSelectOpenChange = useCallback((open: boolean) => {
    setTaskSelectOpen(open);
    if (!open) {
      setTaskSearchText('');
      setSearchedTaskProjectOptions([]);
      setSearchedTaskOptions([]);
      setActiveTaskProjectId(undefined);
      setIsTaskSearchLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!taskSelectOpen) {
      return;
    }

    if (typeof activeTaskProjectId === 'number') {
      return;
    }

    if (taskSearchText.trim().length > 0) {
      return;
    }

    const onSearchTaskProjects = actions.onSearchTaskProjects;
    if (!onSearchTaskProjects) {
      return;
    }

    let canceled = false;
    setIsTaskSearchLoading(true);

    onSearchTaskProjects('')
      .then((projectOptions) => {
        if (canceled) {
          return;
        }

        setSearchedTaskProjectOptions(
          projectOptions.map((projectOption) => ({
            value: projectOption.value,
            label: projectOption.label,
            kind: 'project',
            projectId: projectOption.projectId,
          })),
        );
      })
      .catch(() => {
        if (canceled) {
          return;
        }

        setSearchedTaskProjectOptions([]);
      })
      .finally(() => {
        if (canceled) {
          return;
        }

        setIsTaskSearchLoading(false);
      });

    return () => {
      canceled = true;
    };
  }, [actions.onSearchTaskProjects, activeTaskProjectId, taskSearchText, taskSelectOpen]);

  useEffect(() => {
    const onSearchTaskProjects = actions.onSearchTaskProjects;
    const onSearchTasks = actions.onSearchTasks;

    if (!taskSelectOpen) {
      return;
    }

    if (typeof activeTaskProjectId === 'number' && !onSearchTasks) {
      return;
    }

    if (typeof activeTaskProjectId !== 'number' && !onSearchTaskProjects) {
      return;
    }

    let canceled = false;
    const timer = window.setTimeout(() => {
      if (typeof activeTaskProjectId === 'number') {
        setIsTaskSearchLoading(true);
        onSearchTasks?.({
          keyword: taskSearchText,
          projectId: activeTaskProjectId,
        })
          .then((taskOptions) => {
            if (canceled) {
              return;
            }

            setSearchedTaskOptions(taskOptions);
          })
          .catch(() => {
            if (canceled) {
              return;
            }

            setSearchedTaskOptions([]);
          })
          .finally(() => {
            if (canceled) {
              return;
            }

            setIsTaskSearchLoading(false);
          });
        return;
      }

      const normalizedSearchKeyword = taskSearchText.trim();
      if (normalizedSearchKeyword.length === 0) {
        return;
      }

      setIsTaskSearchLoading(true);
      onSearchTaskProjects?.(normalizedSearchKeyword)
        .then((projectOptions) => {
          if (canceled) {
            return;
          }

          setSearchedTaskProjectOptions(
            projectOptions.map((projectOption) => ({
              value: projectOption.value,
              label: projectOption.label,
              kind: 'project',
              projectId: projectOption.projectId,
            })),
          );
        })
        .catch(() => {
          if (canceled) {
            return;
          }

          setSearchedTaskProjectOptions([]);
        })
        .finally(() => {
          if (canceled) {
            return;
          }

          setIsTaskSearchLoading(false);
        });
    }, 250);

    return () => {
      canceled = true;
      window.clearTimeout(timer);
    };
  }, [actions.onSearchTaskProjects, actions.onSearchTasks, activeTaskProjectId, taskSearchText, taskSelectOpen]);

  const taskSelectNotFoundContent = isTaskSearchLoading
    ? (activeTaskProjectId ? tCreate('ticket.search.loadingTicket') : tCreate('ticket.search.loadingProject'))
    : taskSearchText.trim().length > 0
      ? (activeTaskProjectId ? tCreate('ticket.search.emptySearchedTicket') : tCreate('ticket.search.emptySearchedProject'))
      : (activeTaskProjectId ? tCreate('ticket.search.emptyAvailableTicket') : tCreate('ticket.search.emptyAvailableProject'));

  const clearTaskSelection = useCallback(() => {
    setTaskValue(undefined);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setSelectedTaskProjectOption(undefined);
    setSelectedTaskDetail(undefined);
    setSelectedTaskMilestone(undefined);
  }, []);

  const handleTaskOptionSelect = useCallback((
    selectedValue: unknown,
    option: {
      kind?: 'project' | 'task';
      projectId?: number;
      label?: unknown;
      value?: unknown;
    },
  ) => {
    if (option.kind === 'project' && typeof option.projectId === 'number') {
      const selectedValueLabel =
        typeof selectedValue === 'object' && selectedValue !== null && 'label' in selectedValue
          ? (selectedValue as { label?: unknown }).label
          : undefined;
      setActiveTaskProjectId(option.projectId);
      setSelectedTaskProjectOption({
        value: `project:${String(option.projectId)}`,
        label: String(selectedValueLabel ?? option.label ?? `project:${String(option.projectId)}`),
        kind: 'project',
        projectId: option.projectId,
      });
      setTaskValue(undefined);
      setTaskSearchText('');
      setSearchedTaskProjectOptions([]);
      setSearchedTaskOptions([]);
      setSelectedTaskDetail(undefined);
      setSelectedTaskMilestone(undefined);
      window.setTimeout(() => {
        setTaskSelectOpen(true);
      }, 0);
      return;
    }

    const normalizedValue = typeof selectedValue === 'object' && selectedValue !== null && 'value' in selectedValue
      ? String((selectedValue as { value?: unknown }).value ?? '')
      : String(selectedValue ?? '');

    const nextValue = normalizedValue.replace(/^task:/, '');
    const matchedTask = searchedTaskOptions.find((task) => task.value === nextValue)
      ?? mergedTaskOptions.find((task) => task.value === nextValue)
      ?? (nextValue === initialTaskValue ? fallbackSelectedTaskDetail : undefined);

    setSelectedTaskProjectOption(undefined);
    setSelectedTaskMilestone(undefined);
    if (matchedTask) {
      setSelectedTaskDetail(matchedTask);
      if (matchedTask.milestone) {
        setSelectedTaskMilestone(matchedTask.milestone);
      }
    } else {
      setSelectedTaskDetail(undefined);
    }

    setTaskValue(nextValue || undefined);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setTaskSelectOpen(false);
  }, [fallbackSelectedTaskDetail, initialTaskValue, mergedTaskOptions, searchedTaskOptions]);

  const openLeaveConfirm = useCallback((
    onConfirm: () => void | Promise<void>,
    onCancel?: () => void,
  ) => {
    leaveConfirmActionRef.current = onConfirm;
    leaveConfirmCancelRef.current = onCancel ?? null;
    setIsLeaveConfirmOpen(true);
  }, []);

  const handleLeaveConfirmClose = useCallback(() => {
    leaveConfirmCancelRef.current?.();
    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);
  }, []);

  const handleLeaveConfirmOk = useCallback(() => {
    const nextAction = leaveConfirmActionRef.current;

    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);

    if (!nextAction) {
      return;
    }

    void Promise.resolve(nextAction()).catch((error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : tCreate('error.pageNavigationFailed');
      message.error(errorMessage);
    });
  }, [message, tCreate]);

  const handleTabChangeRequest = useCallback((nextTab: MRTabKey) => {
    if (isEditDirty) {
      openLeaveConfirm(() => {
        handleTabChange(nextTab);
      });
      return;
    }

    handleTabChange(nextTab);
  }, [handleTabChange, isEditDirty, openLeaveConfirm]);

  useUnsavedChangesGuard({
    hasUnsavedChanges,
    allowNavigationRef,
    interactionBoundaryRef: rootRef,
    openLeaveConfirm,
    popState: {
      mode: 'historyBack',
      stateKey: 'mrDetailEditUnsavedGuard',
    },
  });

  const isEditingReviewComment = activeReviewEdit !== null;
  const changePreviews = useMemo<MRDiffPreview[]>(() => {
    const previews: MRDiffPreview[] = [];
    const seenByFilename = new Set<string>();
    const commentsByFilename = new Map<string, MRDiffComment[]>();
    const mergePreviewComments = (comments: MRDiffComment[]) => {
      const deduped = new Map<string, MRDiffComment>();
      comments.forEach((comment) => {
        const key = comment.reviewId != null ? `review:${comment.reviewId}` : `id:${comment.id}`;
        if (!deduped.has(key)) {
          deduped.set(key, comment);
        }
      });
      return Array.from(deduped.values());
    };
    const rootReviews = new Map<number, MergeRequestDetailData['reviews'][number]>();
    const childReviewsByRootId = new Map<number, MergeRequestDetailData['reviews'][number][]>();

    resolvedData.reviews.forEach((review) => {
      const parentId = Number(review.parentId);
      if (parentId === 0) {
        rootReviews.set(review.id, review);
        return;
      }
      const existingChildren = childReviewsByRootId.get(parentId) ?? [];
      existingChildren.push(review);
      childReviewsByRootId.set(parentId, existingChildren);
    });

    rootReviews.forEach((rootReview) => {
      const position = rootReview.reviewText?.position;
      if (!position) {
        return;
      }

      const filename =
        position?.newPath ??
        position?.oldPath ??
        'unknown';
      const line =
        typeof position?.newLine === 'number'
          ? { side: 'new' as const, lineNumber: position.newLine }
          : typeof position?.oldLine === 'number'
            ? { side: 'old' as const, lineNumber: position.oldLine }
            : undefined;
      const existingComments = commentsByFilename.get(filename) ?? [];
      const threadReviews = [rootReview, ...(childReviewsByRootId.get(rootReview.id) ?? [])];

      threadReviews.forEach((review) => {
        const text = review.reviewText?.comment?.trim();
        if (!text) {
          return;
        }
        existingComments.push({
          id: `thread-${rootReview.id}-review-${review.id}`,
          threadId: rootReview.id,
          parentId: Number(review.parentId),
          reviewId: review.id,
          reviewType: review.reviewText?.type,
          position: review.reviewText?.position,
          authorName: review.userNm || 'Unknown',
          authorUserId: review.userId,
          authorAvatarUrl: review.userProfiles,
          createdAt: review.createAt ?? '2026-02-01T00:00:00Z',
          text,
          line,
        });
      });
      commentsByFilename.set(filename, existingComments);
    });

    apiDiffPreviews.forEach((preview, index) => {
      const filename = preview.filename || 'unknown';
      if (seenByFilename.has(filename)) {
        return;
      }
      seenByFilename.add(filename);
      previews.push({
        id: preview.id || `diff-${index + 1}`,
        filename,
        oldCode: preview.oldCode ?? '',
        newCode: preview.newCode ?? '',
        oldPath: preview.oldPath ?? filename,
        newPath: preview.newPath ?? filename,
        diffRefs: preview.diffRefs,
        comments: mergePreviewComments([
          ...(commentsByFilename.get(filename) ?? []),
          ...(preview.comments ?? []),
        ]),
      });
    });

    if (previews.length === 0) {
      return [];
    }

    return previews;
  }, [
    apiDiffPreviews,
    resolvedData.reviews,
  ]);
  const changesToolbar = useMemo(
    () => ({
      sourceBranchLabel: resolvedData.mr.sourceBranchNm ?? '',
      targetBranchLabel: resolvedData.mr.targetBranchNm ?? '',
      filesChanged: resolvedData.ui.stats?.filesChanged ?? changePreviews.length,
      additions: resolvedData.ui.stats?.additions ?? 0,
      deletions: resolvedData.ui.stats?.deletions ?? 0,
    }),
    [
      changePreviews.length,
      resolvedData.mr.sourceBranchNm,
      resolvedData.mr.targetBranchNm,
      resolvedData.ui.stats?.additions,
      resolvedData.ui.stats?.deletions,
      resolvedData.ui.stats?.filesChanged,
    ],
  );

  const currentUserCandidateIds = useMemo(
    () => resolvedData.ui.currentUserCandidateIds ?? [],
    [resolvedData.ui.currentUserCandidateIds],
  );
  const rejectedApprovalActor = resolveRejectedApprovalActor({
    reviewerId: resolvedData.mr.reviewerId,
    reviewerNm: resolvedData.mr.reviewerNm,
    rejectedApprovalEntries: resolvedData.ui.rejectedApprovalEntries,
  });
  const rejectedReviewerId = rejectedApprovalActor?.userId ?? '';
  const rejectedReviewerNameFromMr = rejectedApprovalActor?.userNm ?? '';
  const approvalScope: MergeRequestApprovalScope =
    resolvedData.ui.approvalScope
    ?? resolveApprovalScope({
      approverUserIds: (resolvedData.ui.approverInfo?.mrApproveUsers ?? []).map((user) => user.userId),
    });
  const approvalUsers = useMemo<MergeRequestUser[]>(() => {
    const fallbackRejectedApprovalUser = rejectedReviewerId
      ? [{
          id: rejectedReviewerId,
          name: rejectedReviewerNameFromMr || rejectedReviewerId,
          username: rejectedReviewerId,
        }]
      : [];

    if (approvalScope === 'allMembers') {
      return fallbackRejectedApprovalUser;
    }

    const reviewerByUserId = new Map(
      (resolvedData.ui.reviewers ?? [])
        .filter((user) => Boolean(user.id))
        .map((user) => [user.id.trim().toLowerCase(), user] as const),
    );

    if ((resolvedData.ui.approverInfo?.mrApproveUsers ?? []).length > 0) {
      const mappedApproverUsers = (resolvedData.ui.approverInfo?.mrApproveUsers ?? []).flatMap((user) => {
        const normalizedUserId = user.userId?.trim() ?? '';
        const normalizedUserName = user.userNm?.trim() ?? '';
        if (!normalizedUserId || !normalizedUserName || normalizedUserName === normalizedUserId) {
          return [];
        }
        const reviewer = reviewerByUserId.get(normalizedUserId.toLowerCase());
        return [{
          id: normalizedUserId,
          name: normalizedUserName,
          username: normalizedUserId,
          avatarUrl: reviewer?.avatarUrl,
        }];
      });

      return mappedApproverUsers.length > 0 ? mappedApproverUsers : fallbackRejectedApprovalUser;
    }
    return fallbackRejectedApprovalUser;
  }, [
    approvalScope,
    rejectedReviewerId,
    rejectedReviewerNameFromMr,
    resolvedData.ui.approverInfo?.mrApproveUsers,
    resolvedData.ui.reviewers,
  ]);
  const approvalSummary = useMemo(() => {
    if (
      resolvedData.ui.approvalSummary
      && (
        resolvedData.ui.approvalSummary.required > 0
        || resolvedData.ui.approvalSummary.approved > 0
        || (resolvedData.ui.approvalSummary.processing ?? 0) > 0
      )
    ) {
      return resolvedData.ui.approvalSummary;
    }
    if (resolvedData.ui.approverInfo) {
      const totalFromProcess = resolvedData.ui.approverInfo.process?.total;
      const required =
        typeof totalFromProcess === 'number' && totalFromProcess > 0
          ? totalFromProcess
          : resolvedData.ui.approverInfo.mrApproveUsers.length > 0
            ? resolvedData.ui.approverInfo.mrApproveUsers.length
            : 1;
      const approved = resolvedData.ui.approverInfo.mrApproveUsers.filter((user) => user.status).length;
      const processing = resolvedData.ui.approverInfo.process?.processing;
      return { required, approved, processing };
    }
    return { required: approvalScope === 'allMembers' ? 1 : Math.max(approvalUsers.length, 1), approved: 0 };
  }, [approvalScope, approvalUsers.length, resolvedData.ui.approvalSummary, resolvedData.ui.approverInfo]);

  const approvalDelta =
    approvedByCurrentUser === initialHasCurrentUserApproved ? 0 : approvedByCurrentUser ? 1 : -1;
  const effectiveApprovedCount = Math.max(0, approvalSummary.approved + approvalDelta);
  const remainingApprovals = Math.max(approvalSummary.required - effectiveApprovedCount, 0);
  const approvalsSatisfied = effectiveApprovedCount >= approvalSummary.required;
  const canCurrentUserApprove = resolvedData.ui.canCurrentUserApprove ?? false;
  const isRequesterCurrentUser = hasIdentity(
    currentUserCandidateIds,
    resolvedData.mr.mrRequesterId ?? null,
  );
  const normalizedTargetBranch = (resolvedData.mr.targetBranchNm ?? '').trim().toLowerCase();
  const isTestApplyTarget = normalizedTargetBranch === 'test';
  const isReleaseTransferMr = isReleaseTransferMrTargetBranch(resolvedData.mr.targetBranchNm);
  const reviewerHelpText = t('detail.' + getMrApproverHelpKey({ targetBranch: resolvedData.mr.targetBranchNm }));
  const isPmOrPlApprovalFlow =
    isReleaseTransferMr
    && approvalScope === 'assignedApprovers'
    && approvalUsers.length > 0
    && approvalUsers.every((user) => MANAGER_ROLE_CODES.has((user.userRoleCode ?? '').trim().toUpperCase()));
  const testApproveStatus = resolvedData.ui.testApproveStatus ?? {
    ecams: false,
    rinoSec: false,
    itbpi: false,
  };
  const isSecurityMergeApproved = !requiresRinoSecApproval || testApproveStatus.rinoSec;
  const mergeEligibility = resolveMrMergeEligibility({
    approvalsSatisfied,
    approveStatus: resolvedData.mr.approveStatus,
    canCurrentUserMerge,
    isSecurityMergeApproved,
    mergeCheck: {
      hasConflicts: resolvedData.mr.hasConflicts,
      mergeStatus: resolvedData.mr.mergeStatus,
      rebase: resolvedData.mr.rebase,
      rebaseInProgress: resolvedData.mr.rebaseInProgress,
    },
  });
  const rebaseInProgress = mergeEligibility.rebaseInProgress;
  const isMergeBlockedByConflict = mergeEligibility.isMergeBlockedByConflict;
  const hasRejectedApproval = mergeEligibility.hasRejectedApproval;
  const shouldShowRebaseAction = mergeEligibility.shouldShowRebaseAction;
  const canMergeNow = mergeEligibility.canMergeNow;
  const canApproveActions = isOpen && canCurrentUserApprove && !hasRejectedApproval;
  const rejectedApprover = hasRejectedApproval && rejectedReviewerId
    ? approvalUsers.find((user) => hasIdentity([user.id], rejectedReviewerId))
    : undefined;
  const rejectedApproverName =
    (rejectedApprover?.name
    ?? rejectedReviewerNameFromMr)
    || rejectedReviewerId
    || t('detail.unknown');
  const approvalPanelState: ApprovalPanelState =
    hasRejectedApproval ? 'rejected' :
    isMerged ? 'approvedAfterMerge' :
    approvalsSatisfied ? 'approvedBeforeMerge' :
    'pending';
  const canTestApplyNow =
    canMergeNow
    && canCurrentUserMerge
    && testApproveStatus.ecams
    && testApproveStatus.itbpi;
  const testApplyBlockedReasons = [
    !testApproveStatus.ecams ? t('detail.testApplyBlockedByEcams') : null,
    (!approvalsSatisfied || hasRejectedApproval) ? t('detail.testApplyBlockedByApprover') : null,
    !isSecurityMergeApproved ? t('detail.testApplyBlockedByRinoSec') : null,
    !testApproveStatus.itbpi ? t('detail.testApplyBlockedByItbpi') : null,
  ].filter((reason): reason is string => Boolean(reason));

  const mergePanelState: 'blocked' | 'rebase' | 'ready' | 'merged' =
    isMerged ? 'merged' :
    shouldShowRebaseAction ? 'rebase' :
    canMergeNow ? 'ready' :
    'blocked';

  const mergeStatusTitle =
    mergePanelState === 'merged' ? t('detail.mergeDoneTitle') :
    mergePanelState === 'ready' ? t('detail.mergeReadyTitle') :
    isMergeBlockedByConflict ? t('detail.mergeConflictTitle') :
    mergePanelState === 'rebase' ? t('detail.rebaseRequiredTitle') :
    t('detail.mergeBlockedTitle');

  const sourceBranchHeadSha = resolvedData.ui.sourceBranchHeadSha?.trim() ?? '';
  const targetBranchHeadSha = resolvedData.ui.targetBranchHeadSha?.trim() ?? '';
  const isConflictWithoutBranchDiff =
    isMergeBlockedByConflict
    && Boolean(sourceBranchHeadSha)
    && sourceBranchHeadSha === targetBranchHeadSha;
  const requiresLocalRebase = resolvedData.mr.mergeError?.toLowerCase().includes('rebase locally') ?? false;

  const mergeStatusHint =
    mergePanelState === 'ready' || mergePanelState === 'merged' ? undefined :
    isMergeBlockedByConflict ? isConflictWithoutBranchDiff
      ? t('detail.mergeConflictNoChangesHint')
      : t('detail.mergeConflictHint') :
    mergePanelState === 'rebase' ? requiresLocalRebase
      ? t('detail.rebaseRequiredLocalHint')
      : t('detail.rebaseRequiredHint') :
    hasRejectedApproval ? t('detail.mergeBlockedByRejection') :
    !isSecurityMergeApproved ? t('detail.mergeBlockedBySecurity') :
    remainingApprovals > 0 ? t('detail.mergeWaitingApprovals') :
    t('detail.mergeBlockedHint');

  const rebaseActionDisabled = rebaseInProgress || isMergeBlockedByConflict;

  const mergedByUserName = isMerged
    ? (resolvedData.mr.requester?.userNm ?? resolvedData.mr.mrRequesterNm ?? undefined)
    : undefined;
  const mergedAt = isMerged
    ? formatRelativeOrDate(resolvedData.ui.updatedAt ?? resolvedData.mr.reviewerDttm, tCommon)
    : undefined;
  const approvalDescription =
    approvalPanelState === 'pending' && approvalScope === 'allMembers'
      ? t('detail.approvalAllMembersDescription')
      : undefined;
  const approvalSummaryLabel =
    approvalPanelState === 'rejected'
      ? t('detail.approvalRejectedByOne', {
          user: rejectedApproverName,
        })
      : approvalPanelState === 'pending'
        ? (
          approvalScope === 'allMembers'
            ? t('detail.approvalMembersRequired', {
                approved: effectiveApprovedCount,
                required: approvalSummary.required,
              })
            : isPmOrPlApprovalFlow
              ? t('detail.approvalPmPlRequired', {
                  approved: effectiveApprovedCount,
                  required: approvalSummary.required,
                })
              : t('detail.approvalApproversRequired', {
                  approved: effectiveApprovedCount,
                  required: approvalSummary.required,
                })
        )
        : t('detail.allApproved', {
            approved: effectiveApprovedCount,
            required: approvalSummary.required,
          });
  const canUseHeaderApprovalActions = !shouldShowRebaseAction && canApproveActions;
  const showHeaderApproveAction =
    canUseHeaderApprovalActions
    && !approvedByCurrentUser
    && approvalPanelState === 'pending';
  const showHeaderCancelApprovalAction =
    canUseHeaderApprovalActions
    && approvedByCurrentUser
    && (approvalPanelState === 'pending' || approvalPanelState === 'approvedBeforeMerge');
  const showHeaderNotifyAction =
    approvalPanelState === 'pending'
    && approvalScope === 'assignedApprovers'
    && !canCurrentUserApprove
    && isRequesterCurrentUser
    && typeof actions.onNotifyApprovalRequest === 'function';
  const showRejectReasonAction =
    approvalPanelState === 'rejected' && Boolean(resolvedData.mr.reviewerComment?.trim());
  const approvalEntries = useMemo<ApprovalEntryView[]>(() => {
    const approvalStatusByUserId = new Map(
      (resolvedData.ui.approverInfo?.mrApproveUsers ?? [])
        .filter((user) => Boolean(user.userId))
        .map((user) => [user.userId.trim().toLowerCase(), Boolean(user.status)]),
    );

    const entries = approvalUsers
      .filter((user) => Boolean(user.id))
      .map((user) => {
        const normalizedUserId = user.id.trim().toLowerCase();
        const isRejected = hasRejectedApproval && normalizedUserId === rejectedReviewerId.toLowerCase();
        return {
          key: user.id,
          name: user.name || user.id,
          avatarUrl: user.avatarUrl,
          state: isRejected ? 'rejected' : approvalStatusByUserId.get(normalizedUserId) ? 'approved' : 'pending',
          isCurrentUser: hasIdentity(currentUserCandidateIds, user.id),
          actionKind:
            isRejected
              ? showRejectReasonAction
                ? 'rejectReason'
                : undefined
              : showHeaderNotifyAction && approvalScope === 'assignedApprovers' && !approvalStatusByUserId.get(normalizedUserId)
                ? 'notify'
                : undefined,
        } satisfies ApprovalEntryView;
      });

    if (approvalScope === 'allMembers') {
      return [...entries].sort((left, right) => {
        const weight = { pending: 0, rejected: 1, approved: 2 } as const;
        if (weight[left.state] !== weight[right.state]) {
          return weight[left.state] - weight[right.state];
        }
        return left.name.localeCompare(right.name);
      });
    }

    return entries;
  }, [
    approvalScope,
    approvalUsers,
    currentUserCandidateIds,
    hasRejectedApproval,
    showHeaderNotifyAction,
    showRejectReasonAction,
    rejectedReviewerId,
    resolvedData.ui.approverInfo?.mrApproveUsers,
  ]);
  const mergeDetailText = isMerged
    ? [
        squashCommits
          ? t('detail.mergeDetailSquashed')
          : t('detail.mergeDetailPreservedCommits'),
        deleteSourceBranchAfterMerge
          ? t('detail.mergeDetailDeletedSourceBranch', { branch: sourceBranch })
          : t('detail.mergeDetailKeptSourceBranch', { branch: sourceBranch }),
      ].join('\n')
    : undefined;

  const handleSubmit = async () => {
    const trimmed = draft.trim();
    if (!trimmed || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      if (activeReviewEdit) {
        await actions.onUpdateComment({
          reviewId: activeReviewEdit.reviewId,
          type: activeReviewEdit.reviewType,
          text: trimmed,
          position: activeReviewEdit.position,
        });
      } else {
        await actions.onAddComment({ text: trimmed, threadId: activeThreadId });
      }
      setDraft('');
      setActiveThreadId(null);
      setActiveReviewEdit(null);
      await refreshDetailAfterMutation();
      message.success(
        activeReviewEdit ? t('detail.commentUpdated') : t('detail.commentCreated'),
      );
    } catch {
      message.error(
        activeReviewEdit ? t('detail.commentUpdateFailed') : t('detail.commentFailed'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveWithComment = async () => {
    const comment = draft.trim();
    if (isSubmitting || isApproving) {
      return;
    }
    if (!comment) {
      setShowApprovalComposerPrompt(true);
      setReviewComposerFocusSignal((prev) => (prev ?? 0) + 1);
      scrollToActivityTarget();
      return;
    }

    setIsSubmitting(true);
    setIsApproving(true);
    try {
      await actions.onApproveWithComment({ text: comment, threadId: activeThreadId });
      setApprovedByCurrentUser(true);
      setShowApprovalComposerPrompt(false);
      setDraft('');
      setActiveThreadId(null);
      await refreshDetailAfterMutation();
      message.success(t('detail.approveSuccess'));
    } catch {
      message.error(t('detail.approveFailed'));
    } finally {
      setIsSubmitting(false);
      setIsApproving(false);
    }
  };

  const handleRejectWithComment = async () => {
    const comment = draft.trim();
    if (isSubmitting || isApproving) {
      return;
    }

    setIsSubmitting(true);
    setIsApproving(true);
    try {
      await actions.onRejectWithComment({ text: comment, threadId: activeThreadId });
      setApprovedByCurrentUser(false);
      setDraft('');
      setActiveThreadId(null);
      await refreshDetailAfterMutation();
      message.success(t('detail.rejectSuccess'));
    } catch {
      message.error(t('detail.rejectFailed'));
    } finally {
      setIsSubmitting(false);
      setIsApproving(false);
    }
  };

  const handleHeaderApprove = async () => {
    if (!showHeaderApproveAction) {
      return;
    }
    setActiveThreadId(null);
    setActiveReviewEdit(null);
    setShowApprovalComposerPrompt(true);
    setReviewComposerFocusSignal((prev) => (prev ?? 0) + 1);
    scrollToActivityTarget();
  };

  const handleStartEdit = () => {
    handleTabChange('overview');
    setIsEditing(true);
    setDescriptionDraft(resolvedData.mr.mrDesc ?? '');
    setReviewerSelection(currentApproverIds);
    setTaskValue(initialTaskValue);
    setTaskSelectOpen(false);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setSelectedTaskProjectOption(undefined);
    setSelectedTaskDetail(fallbackSelectedTaskDetail);
    setSelectedTaskMilestone(
      fallbackSelectedTaskDetail?.milestone ?? toTaskMilestoneDetail(resolvedData.ui.linkedMilestoneSummary),
    );
    setDeleteSourceBranchAfterMerge(
      resolvedData.ui.mergeOptions?.deleteSourceBranchAfterMerge ?? false,
    );
    setPluginSettings(resolvedPluginSettings);
  };

  const handleCancelEdit = () => {
    if (isEditDirty) {
      openLeaveConfirm(() => {
        setIsEditing(false);
        setDescriptionDraft(resolvedData.mr.mrDesc ?? '');
        setReviewerSelection(currentApproverIds);
        setTaskValue(initialTaskValue);
        setTaskSelectOpen(false);
        setTaskSearchText('');
        setActiveTaskProjectId(undefined);
        setSearchedTaskProjectOptions([]);
        setSearchedTaskOptions([]);
        setSelectedTaskProjectOption(undefined);
        setSelectedTaskDetail(fallbackSelectedTaskDetail);
        setSelectedTaskMilestone(
          fallbackSelectedTaskDetail?.milestone ?? toTaskMilestoneDetail(resolvedData.ui.linkedMilestoneSummary),
        );
        setDeleteSourceBranchAfterMerge(
          resolvedData.ui.mergeOptions?.deleteSourceBranchAfterMerge ?? false,
        );
        setPluginSettings(resolvedPluginSettings);
      });
      return;
    }

    setIsEditing(false);
    setDescriptionDraft(resolvedData.mr.mrDesc ?? '');
    setReviewerSelection(currentApproverIds);
    setTaskValue(initialTaskValue);
    setTaskSelectOpen(false);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setSelectedTaskDetail(fallbackSelectedTaskDetail);
    setSelectedTaskMilestone(
      fallbackSelectedTaskDetail?.milestone ?? toTaskMilestoneDetail(resolvedData.ui.linkedMilestoneSummary),
    );
    setDeleteSourceBranchAfterMerge(
      resolvedData.ui.mergeOptions?.deleteSourceBranchAfterMerge ?? false,
    );
    setPluginSettings(resolvedPluginSettings);
  };

  const handleSaveEdit = async () => {
    setIsSaving(true);
    try {
      await actions.onUpdateMergeRequest({
        description: descriptionDraft,
        approverIds: reviewerSelection,
        issueId: selectedIssueId,
        milestoneId: selectedMilestoneId,
        pmsInfo: selectedTaskPmsInfo,
        deleteSourceBranchAfterMerge,
        pluginSettings,
      });
      setIsEditing(false);
      await refreshDetailAfterMutation();
      message.success(t('detail.updateSuccess'));
    } catch {
      message.error(t('detail.updateFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleMrStatus = async () => {
    if (isStatusUpdating) {
      return;
    }

    setIsStatusUpdating(true);
    try {
      await actions.onToggleMrStatus();
      setIsSettingsPopoverOpen(false);
      await refreshDetailAfterMutation();
      message.success(
        t('detail.statusChanged', {
          state: t('state.closed'),
        }),
      );
    } catch {
      message.error(t('detail.statusChangeFailed'));
    } finally {
      setIsStatusUpdating(false);
    }
  };

  const handleCancel = () => {
    setDraft('');
    setActiveThreadId(null);
    setActiveReviewEdit(null);
    setShowApprovalComposerPrompt(false);
  };

  const handleEditReview = (threadId: number, reviewId: number) => {
    const thread = resolvedData.ui.threads.find((item) => item.id === threadId);
    const review = thread?.reviews.find((item) => item.id === reviewId);
    const reviewType = review?.reviewText?.type?.trim();
    if (!review || !reviewType) {
      return;
    }
    setActiveThreadId(threadId);
    setActiveReviewEdit({
      threadId,
      reviewId,
      reviewType,
      position: review.reviewText?.position,
    });
    setDraft(review?.reviewText?.comment ?? '');
  };

  const handleReplyToThread = (threadId: number) => {
    setActiveThreadId(threadId);
    setActiveReviewEdit(null);
    setDraft('');
  };

  const handleOpenConflictGuide = () => {
    setIsConflictGuideOpen(true);
  };

  const handleCancelApproval = async () => {
    if (isApproving || !showHeaderCancelApprovalAction || !approvedByCurrentUser) {
      return;
    }
    setIsApproving(true);
    try {
      await actions.onCancelApproval();
      setApprovedByCurrentUser(false);
      await refreshDetailAfterMutation();
      message.success(t('detail.cancelApproveSuccess'));
    } catch {
      message.error(t('detail.cancelApproveFailed'));
    } finally {
      setIsApproving(false);
    }
  };

  const handleNotifyApprovalRequest = async () => {
    if (!showHeaderNotifyAction || !actions.onNotifyApprovalRequest) {
      return;
    }

    setIsApproving(true);
    try {
      await actions.onNotifyApprovalRequest();
      message.success(t('detail.notifySuccess'));
    } catch {
      message.error(t('detail.notifyFailed'));
    } finally {
      setIsApproving(false);
    }
  };

  const handleJumpToRejectReason = () => {
    const reviewerComment = resolvedData.mr.reviewerComment?.trim();
    if (!reviewerComment) {
      return;
    }

    setIsRejectReasonOpen(true);
  };

  const handleMerge = async () => {
    if (isMerging || !canMergeNow || !canCurrentUserMerge) {
      return;
    }
    setIsMerging(true);
    try {
      await actions.onMerge({
        deleteSourceBranchAfterMerge,
        squashCommits,
      });
      // 머지 처리 후 백엔드 상태 반영 지연을 고려해 2초 뒤 상세를 재조회한다.
      await refreshDetailAfterMutation({ delayMs: 2000 });
    } finally {
      setIsMerging(false);
    }
  };

  const handleRebase = async () => {
    if (!actions.onRebase || isRebasing || rebaseActionDisabled || !shouldShowRebaseAction) {
      return;
    }

    setIsRebasing(true);
    try {
      await actions.onRebase();
      message.success(t('detail.rebaseRequestedSuccess'));
      await refreshDetailAfterMutation();
    } catch {
      message.error(t('detail.rebaseRequestedFailed'));
    } finally {
      setIsRebasing(false);
    }
  };

  const handleViewCommitFiles = (item: MRCommitItem) => {
    if (!actions.onViewCommitFiles) {
      return;
    }

    void actions.onViewCommitFiles({
      commitId: item.id,
      branch: sourceBranch && sourceBranch !== '-' ? sourceBranch : undefined,
      projectId:
        resolvedData.mr.prjId && Number(resolvedData.mr.prjId) > 0
          ? Number(resolvedData.mr.prjId)
          : loadPayload?.projectId,
    });
  };

  const handleSelectCommit = async (item: MRCommitItem) => {
    if (!actions.onSelectCommit) {
      return;
    }
    await actions.onSelectCommit({
      commitId: item.id,
      projectId:
        resolvedData.mr.prjId && Number(resolvedData.mr.prjId) > 0
          ? Number(resolvedData.mr.prjId)
          : loadPayload?.projectId,
    });
  };

  const handleAddFileComment = async (payload: {
    fileId: string;
    filename: string;
    text: string;
    threadId?: number;
    parentId?: number;
    line?: { side: 'old' | 'new'; lineNumber: number };
    position?: {
      positionType: 'text';
      baseSha: string;
      startSha: string;
      headSha: string;
      oldPath: string;
      newPath: string;
      oldLine?: number | null;
      newLine?: number | null;
    };
  }) => {
    await actions.onAddComment({
      text: payload.text,
      threadId: payload.threadId,
      parentId: payload.parentId,
      position: payload.position,
    });
    await refreshDetailAfterMutation();
  };

  const handleUpdateComment = async (payload: {
    reviewId: number;
    type: string;
    text: string;
    position?: ActivityThread['reviews'][number]['reviewText']['position'];
  }) => {
    await actions.onUpdateComment(payload);
    await refreshDetailAfterMutation();
  };

  const isDescriptionOverLimit = isMrTextOverLimit(descriptionDraft, MR_DESCRIPTION_LIMIT);
  const isDraftOverLimit = isMrTextOverLimit(draft);
  const canSubmitComment = draft.trim().length > 0 && !isDraftOverLimit && !isSubmitting && !isApproving;
  const canSubmitApprovalAction = !isSubmitting && !isApproving;
  const handleDescriptionDraftChange = (nextValue: string) => {
    setDescriptionDraft((prev) => constrainMrTextLength(prev, nextValue, MR_DESCRIPTION_LIMIT));
  };
  const handleDraftChange = (nextValue: string) => {
    if (nextValue.trim()) {
      setShowApprovalComposerPrompt(false);
    }
    setDraft((prev) => constrainMrTextLength(prev, nextValue));
  };

  const overviewTab = (
    <OverviewTab
      t={t}
      isEditing={isEditing}
      isEditModeOnly={isEditing}
      descriptionDraft={descriptionDraft}
      onDescriptionChange={handleDescriptionDraftChange}
      mergeOptionsTitle={t('detail.mergeOptionsLabel')}
      approvedByCurrentUser={approvedByCurrentUser}
      isApproving={isApproving}
      onHeaderApprove={showHeaderApproveAction ? handleHeaderApprove : undefined}
      onHeaderCancelApproval={showHeaderCancelApprovalAction ? handleCancelApproval : undefined}
      onNotifyApprovalRequest={showHeaderNotifyAction ? handleNotifyApprovalRequest : undefined}
      onJumpToRejectReason={showRejectReasonAction ? handleJumpToRejectReason : undefined}
      onCancelApproval={
        canApproveActions && !isEditingReviewComment ? handleCancelApproval : undefined
      }
      approvalSummaryLabel={approvalSummaryLabel}
      approvalDescription={approvalDescription}
      approvalEntries={approvalEntries}
      approvalPanelState={approvalPanelState}
      showMergeStatusPanel={!isClosed && !hasRejectedApproval}
      mergePanelState={mergePanelState}
      mergeStatusTitle={mergeStatusTitle}
      mergeStatusHint={mergeStatusHint}
      isTestApplyTarget={isTestApplyTarget}
      canTestApplyNow={canTestApplyNow}
      testApplyBlockedReasons={testApplyBlockedReasons}
      isMergeBlockedByConflict={isMergeBlockedByConflict}
      canMergeNow={canMergeNow}
      canCurrentUserMerge={canCurrentUserMerge}
      isMerging={isMerging}
      rebaseActionDisabled={rebaseActionDisabled}
      isRebasing={isRebasing}
      onRebase={handleRebase}
      onOpenConflictGuide={isMergeBlockedByConflict ? handleOpenConflictGuide : undefined}
      deleteSourceBranchAfterMerge={deleteSourceBranchAfterMerge}
      onDeleteSourceBranchAfterMergeChange={setDeleteSourceBranchAfterMerge}
      onMerge={handleMerge}
      mergedByUserName={mergedByUserName ?? undefined}
      mergedAt={mergedAt}
      mergeDetailText={mergeDetailText}
      activitySectionId={ACTIVITY_SECTION_ID}
      activitySummaryLabel={activitySummaryLabel}
      activityBulkActionLabel={activityBulkActionLabel}
      activityFilterOptions={activityFilterOptions}
      selectedActivityFilters={selectedActivityFilters}
      onToggleActivityFilter={toggleActivityFilter}
      onToggleAllActivityFilters={toggleAllActivityFilters}
      // Activity thread는 onLoadDetail에서 /user/activity 기반으로 구성되며,
      // 화면 필터는 selectedActivityFilters로 프론트에서만 적용한다.
      threads={filteredActivityThreads}
      inlineDiffContextByThreadId={resolvedData.ui.inlineDiffContextByThreadId}
      activeThreadId={activeThreadId}
      draft={draft}
      onDraftChange={handleDraftChange}
      onSubmit={handleSubmit}
      onApproveWithComment={
        canApproveActions && approvalPanelState === 'pending' && !isEditingReviewComment
          ? handleApproveWithComment
          : undefined
      }
      onRejectWithComment={
        canApproveActions && approvalPanelState === 'pending' && !isEditingReviewComment
          ? handleRejectWithComment
          : undefined
      }
      approvalComposerPromptActive={showApprovalComposerPrompt && draft.trim().length === 0}
      approvalComposerPromptMessage={t('detail.approvalCommentRequired')}
      rejectWithCommentDisabled={approvedByCurrentUser}
      onCancel={handleCancel}
      canSubmit={canSubmitComment}
      canSubmitApprovalAction={canSubmitApprovalAction}
      onReply={handleReplyToThread}
      onEditReview={handleEditReview}
      currentUserCandidateIds={currentUserCandidateIds}
      collapseLabel={t('detail.collapseComments')}
      expandLabel={t('detail.expandComments')}
      commentInputPlaceholder={t('detail.commentInputPlaceholder')}
      submitLabel={isEditingReviewComment ? t('detail.commentUpdateSubmit') : undefined}
      reviewComposerFocusSignal={reviewComposerFocusSignal}
      mrInfoSeq={resolvedData.mr.mrInfoSeq ?? loadPayload?.mrInfoSeq}
      linkedTicketSummary={linkedTicketSummary}
      linkedMilestoneSummary={linkedMilestoneSummary}
      selectOptions={selectOptions}
      reviewerSelection={reviewerSelection}
      reviewerHelpText={reviewerHelpText}
      onReviewerSelectionChange={setReviewerSelection}
      selectedTask={selectedTask}
      taskSelectOpen={taskSelectOpen}
      taskSearchText={taskSearchText}
      taskSelectValues={taskSelectValues}
      taskSelectTagLabels={taskSelectTagLabels}
      visibleTaskSelectOptions={visibleTaskSelectOptions}
      taskSelectPopupTitle={taskSelectPopupTitle}
      taskSelectNotFoundContent={taskSelectNotFoundContent}
      onTaskSelectOpenChange={handleTaskSelectOpenChange}
      onTaskSearchChange={setTaskSearchText}
      onTaskClear={clearTaskSelection}
      onTaskDeselect={(value) => {
        if (value.startsWith('project:')) {
          setActiveTaskProjectId(undefined);
          setTaskSearchText('');
          setSearchedTaskProjectOptions([]);
          setSearchedTaskOptions([]);
          setSelectedTaskProjectOption(undefined);
          return;
        }

        if (value.startsWith('task:')) {
          clearTaskSelection();
        }
      }}
      onTaskSelect={handleTaskOptionSelect}
      onCancelEdit={handleCancelEdit}
      onSaveEdit={handleSaveEdit}
      cancelEditLabel={tCommon('cancel')}
      saveEditLabel={tCommon('save')}
      isEditSaving={isSaving}
      isEditSaveDisabled={isSaving || isDescriptionOverLimit}
      pluginKeys={pluginKeys}
      pluginSettings={pluginSettings}
      onPluginSettingChange={(pluginKey, enabled) => {
        setPluginSettings((prev) => ({
          ...prev,
          [pluginKey]: enabled,
        }));
      }}
      latestPipeline={pipelineItems[0] ?? null}
      onSelectPipeline={handleSelectPipeline}
      sourceBranch={sourceBranch}
      targetBranch={targetBranch}
      securitySummary={resolvedData.ui.securitySummary ?? null}
      onViewSecurityResult={actions.onViewSecurityResult ? handleViewSecurityResult : undefined}
      onActivityObjectClick={actions.onActivityObjectClick}
    />
  );

  if (isLoadingDetail && !data && !loadedData) {
    return (
      <div className={styles.page}>
        <Flex vertical align="center" justify="center" gap={8} style={{ minHeight: 320 }}>
          <Text type="secondary">{t('detail.loading')}</Text>
        </Flex>
      </div>
    );
  }

  if (hasLoadError && !data && !loadedData) {
    return (
      <div className={styles.page}>
        <Flex vertical align="center" justify="center" gap={12} style={{ minHeight: 320 }}>
          <Text type="danger">{t('detail.loadFailed')}</Text>
          <Button onClick={() => void handleRetryLoadDetail()} loading={isLoadingDetail}>
            {tCommon('retry')}
          </Button>
        </Flex>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={styles.page} style={detailStyleVars}>
      <CursorTooltip tips={{
        'mr-overview': { title: t('detail.tabs.overview'), body: t('detail.tips.overview'), width: 374 },
        'mr-commits': { title: t('detail.tabs.commits'), body: t('detail.tips.commits'), width: 312 },
        'mr-pipelines': { title: t('detail.tabs.pipelines'), body: t('detail.tips.pipelines'), width: 345 },
        'mr-changes': { title: t('detail.tabs.changes'), body: t('detail.tips.changes'), width: 290 },
        'mr-merge': {
          title: t('detail.tips.mergeTitle'),
          body: t.rich('detail.tips.merge', { strong: (text) => <strong>{text}</strong> }),
          width: 375,
        },
        'mr-comment': {
          title: t('detail.tips.commentTitle'),
          body: t.rich('detail.tips.comment', { strong: (text) => <strong>{text}</strong> }),
          width: 360,
        },
      }} />
      <Flex vertical gap={16}>
        <div className={styles.headerBlock}>
          <div className={styles.titleRow}>
            <div className={styles.titleLead}>
              <BackButton
                ariaLabel={tCommon('back')}
                onClick={() => window.history.back()}
              />
              <Title level={3}>
                {resolvedData.mr.mrTitle ?? t('detail.noTitle')}
              </Title>
            </div>
            <div className={styles.metaActions}>
              {!isEditing && isRequesterCurrentUser ? (
                <>
                  <Button onClick={handleStartEdit}>
                    {t('detail.editDescription')}
                  </Button>
                  <Popover
                    trigger="click"
                    placement="bottomRight"
                    open={isSettingsPopoverOpen}
                    onOpenChange={setIsSettingsPopoverOpen}
                    getPopupContainer={getEditPopupContainer}
                    classNames={{ root: styles.settingsPopoverOverlay }}
                    content={(
                      <div className={styles.settingsPopoverContent}>
                        <div className={styles.settingsPopoverRow}>
                          <Text className={styles.settingsPopoverTitle}>
                            {t('detail.settingsNotification')}
                          </Text>
                          <Switch checked={isNotificationEnabled} onChange={setIsNotificationEnabled} />
                        </div>
                        {canCloseMr && (
                          <Button
                            type="text"
                            className={styles.settingsPopoverAction}
                            loading={isStatusUpdating}
                            onClick={() => void handleToggleMrStatus()}
                          >
                            {t('detail.changeToClosed')}
                          </Button>
                        )}
                      </div>
                    )}
                  >
                    <Button
                      icon={<SettingOutlined />}
                      size="medium"
                    />
                  </Popover>
                </>
              ) : null}
            </div>
          </div>
          <Flex align="center" className={styles.metaRow} gap={8} wrap="wrap">
            <MergeRequestStatusTag status={normalizedStatus} bordered={false} />
            <Text>{requester?.name ?? t('detail.unknown')}</Text>
            <Text className={styles.metaDivider}>·</Text>
            <Text type="secondary">
              {t('detail.createdAt', {
                date: formatRelativeOrDate(resolvedData.mr.requestDttm, tCommon),
              })}
            </Text>
            <Text className={styles.metaDivider}>·</Text>
            <div className={styles.metaBranchPair}>
              <ShiTagBranchPair
                sourceBranch={sourceBranch}
                targetBranch={targetBranch}
                sourceMaxWidth={180}
                targetMaxWidth={180}
              />
            </div>
            <Text className={styles.metaDivider}>·</Text>
            <Text type="secondary">
              {t('detail.updatedAt', {
                date: formatRelativeOrDate(
                  resolvedData.ui.updatedAt ?? resolvedData.mr.reviewerDttm ?? (mrRaw.assigneeDttm as string | undefined),
                  tCommon,
                ),
              })}
            </Text>
          </Flex>
        </div>

        {!isEditing ? (
          <Tabs
            className={styles.detailTabs}
            activeKey={internalActiveTab}
            onChange={(value) => handleTabChangeRequest(value as MRTabKey)}
            type="card"
            size="small"
            items={(['overview', 'commits', 'pipelines', 'changes'] as const).map((key) => ({
              key,
              label: <span data-cursor-tip={`mr-${key}`}>{t(`detail.tabs.${key}`)}</span>,
            }))}
          />
        ) : null}

        {isEditing || internalActiveTab === 'overview' ? overviewTab : null}

        {!isEditing && internalActiveTab === 'pipelines' ? (
          <PipelinesTab
            items={pipelineItems}
            isLoading={isPipelineLoading}
            hasError={hasPipelineError}
            onRetry={handleRetryLoadPipelines}
            actions={{
              onSelectPipeline: handleSelectPipeline,
              onOpenBranch: actions.onOpenBranch,
              onOpenCommit: actions.onOpenCommit,
              onShouldPromptRetryVariables: actions.onShouldPromptRetryVariables,
              onRetryPipeline: actions.onRetryPipeline,
              onCancelPipeline: actions.onCancelPipeline,
            }}
          />
        ) : null}

        {!isEditing && internalActiveTab === 'commits' ? (
          <CommitsTab
            commits={commitItems}
            actions={
              {
                ...(actions.onViewCommitFiles ? { onViewFiles: handleViewCommitFiles } : {}),
                ...(actions.onSelectCommit ? { onSelectCommit: handleSelectCommit } : {}),
              }
            }
          />
        ) : null}

        {!isEditing && internalActiveTab === 'changes' ? (
          <ChangesTab
            previews={changePreviews}
            toolbar={changesToolbar}
            onAddFileComment={handleAddFileComment}
            onUpdateComment={handleUpdateComment}
            currentUserCandidateIds={currentUserCandidateIds}
          />
        ) : null}
      </Flex>

      <BasicModal
        open={isLeaveConfirmOpen}
        title={t('detail.leaveConfirm.title')}
        onCancel={handleLeaveConfirmClose}
        footer={[
          <BasicModal.CancelButton key='cancel' onClick={handleLeaveConfirmClose}>
            {t('detail.leaveConfirm.continueEditing')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton key='ok' onClick={handleLeaveConfirmOk}>
            {t('detail.leaveConfirm.leave')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        <Text>{t('detail.leaveConfirm.description')}</Text>
      </BasicModal>

      <BasicModal
        open={isConflictGuideOpen}
        onCancel={() => setIsConflictGuideOpen(false)}
        title=''
        width={400}
        closable={false}
        className={styles.conflictGuideModal}
        bodyClassName={styles.conflictGuideBody}
        footer={(
          <BasicModal.ConfirmButton
            onClick={() => setIsConflictGuideOpen(false)}
            className={styles.conflictGuideConfirmButton}
          >
            {t('detail.conflictGuideConfirm')}
          </BasicModal.ConfirmButton>
        )}
      >
        <div className={styles.conflictGuideShell}>
          <div className={styles.conflictGuideIcon} aria-hidden='true'>
            <InfoCircleFilled style={{ color: token.colorInfo, fontSize: 24 }} />
          </div>
          <div className={styles.conflictGuideContent}>
            <p className={styles.conflictGuideTitle}>{t('detail.conflictGuideTitle')}</p>
            <div className={styles.conflictGuideNotice}>
              <p className={styles.conflictGuideNoticeText}>
                {t('detail.conflictGuideNoticeLine1')}
              </p>
              <p className={styles.conflictGuideNoticeText}>
                {t('detail.conflictGuideNoticeLine2')}
              </p>
            </div>
            <div className={styles.conflictGuideCodeBlock}>
              {CONFLICT_GUIDE_CODE_LINES.map((line, index) => (
                line ? (
                  <p key={`${line}-${String(index)}`} className={styles.conflictGuideCodeLine}>
                    {line}
                  </p>
                ) : (
                  <div
                    key={`spacer-${String(index)}`}
                    className={styles.conflictGuideCodeSpacer}
                    aria-hidden='true'
                  />
                )
              ))}
            </div>
          </div>
        </div>
      </BasicModal>

      <BasicModal
        open={isRejectReasonOpen}
        title={t('detail.approvalRejectReason')}
        onCancel={() => setIsRejectReasonOpen(false)}
        footer={(
          <BasicModal.CancelButton onClick={() => setIsRejectReasonOpen(false)}>
            {tCommon('close')}
          </BasicModal.CancelButton>
        )}
      >
        <div style={{ whiteSpace: 'pre-wrap' }}>
          {resolvedData.mr.reviewerComment?.trim()}
        </div>
      </BasicModal>
    </div>
  );
}
