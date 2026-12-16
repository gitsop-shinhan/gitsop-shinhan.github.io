'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  BranchesOutlined,
  CopyOutlined,
  LoadingOutlined,
  PullRequestOutlined,
} from '@/components/common/icons';
import {
  Alert,
  Avatar,
  Button,
  Checkbox,
  Empty,
  Form,
  Input,
  Select,
  Space,
  Spin,
  Switch,
  Tag,
  Typography,
  message,
  theme,
} from 'antd';
import MarkdownEditor from '@/components/common/markdown-editor';
import { PipelineStatusTag } from '@/components/pipelines/common/pipeline-status';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import ShiIcon_Git from '@/components/common/shi-icon/git';
import ShiListElementStar from '@/components/common/shi-list-element-star';
import { BasicModal } from '@/components/layout';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { useTranslations } from 'next-intl';
import { getRelativeTime } from '@/lib/utils/date';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import { getMrApproverHelpKey } from '@/lib/merge-requests/approver-help-text';
import type { MRCreateLoadPayload, MRCreateScreenActions } from './actions';
import type {
  MRCreateCommitSummary,
  MRCreateFormValues,
  MRCreateScreenData,
  MRCreateTaskMilestoneDetail,
  MRCreateTaskOption,
} from './types';
import { copyToClipboard } from '@/lib/utils/clipboard';
import {
  MR_DESCRIPTION_LIMIT,
  constrainMrTextLength,
  getMrTextCounterLabel,
  isMrTextOverLimit,
} from '@/lib/text-limit';
import styles from './mr-create-screen.module.css';

const { Text, Title } = Typography;
const DRAFT_PREFIX = '[Draft]';
const sidebarSelectClassNames = { popup: { root: styles.sidebarSelectPopup } } as const;
const tertiaryTextStyle = { color: 'var(--mr-create-text-tertiary)' } as const;

type MRCreateStyleVars = CSSProperties & {
  '--mr-create-page-bg'?: string;
  '--mr-create-surface'?: string;
  '--mr-create-surface-muted'?: string;
  '--mr-create-surface-subtle'?: string;
  '--mr-create-border'?: string;
  '--mr-create-border-hover'?: string;
  '--mr-create-text'?: string;
  '--mr-create-text-secondary'?: string;
  '--mr-create-text-tertiary'?: string;
  '--mr-create-primary'?: string;
  '--mr-create-primary-bg'?: string;
  '--mr-create-primary-hover'?: string;
  '--mr-create-primary-active'?: string;
  '--mr-create-primary-text'?: string;
  '--mr-create-warning'?: string;
  '--mr-create-warning-bg'?: string;
  '--mr-create-error'?: string;
};

const getSelectPopupContainer = (trigger: HTMLElement) =>
  trigger.parentElement ?? document.body;

const stripDraftPrefix = (value: string) => value.replace(/^\[draft\]\s*/i, '');
const hasDraftPrefix = (value: string) => /^\[draft\]\s*/i.test(value);
const formatDateOnly = (value?: string) => value?.trim() || '-';

const applyDraftPrefix = (value: string) => {
  const normalized = stripDraftPrefix(value).trimStart();
  return normalized.length > 0 ? `${DRAFT_PREFIX} ${normalized}` : `${DRAFT_PREFIX} `;
};

const constrainMrCreateTitle = (value: string, maxLength: number) => {
  const normalizedTitle = stripDraftPrefix(value).slice(0, maxLength);
  return hasDraftPrefix(value) ? applyDraftPrefix(normalizedTitle) : normalizedTitle;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
};

const matchesSelectSearch = (
  inputValue: string,
  option?: { label?: unknown; value?: unknown },
) => {
  const normalizedInput = inputValue.trim().toLowerCase();
  if (!normalizedInput) {
    return true;
  }

  const normalizedLabel = String(option?.label ?? '').toLowerCase();
  const normalizedValue = String(option?.value ?? '').toLowerCase();
  return normalizedLabel.includes(normalizedInput) || normalizedValue.includes(normalizedInput);
};

const toSnapshot = (payload: MRCreateFormValues) => JSON.stringify({
  ...payload,
  approverIds: [...payload.approverIds].sort(),
  enabledPluginIds: [...payload.enabledPluginIds].sort(),
});

const normalizeInitialValues = (data: MRCreateScreenData): MRCreateFormValues => {
  const defaultPluginIds = data.pluginOptions
    .filter((plugin) => plugin.defaultEnabled)
    .map((plugin) => plugin.id);

  const init = data.initialValues;
  const normalizedTitle = init?.title ?? '';
  const isDraft = init?.isDraft ?? hasDraftPrefix(normalizedTitle);

  return {
    sourceBranch: init?.sourceBranch ?? '',
    targetBranch: init?.targetBranch ?? '',
    title: isDraft ? applyDraftPrefix(normalizedTitle) : normalizedTitle,
    description: init?.description ?? '',
    approverIds: init?.approverIds ?? [],
    taskValue: init?.taskValue,
    deleteSourceBranch: init?.deleteSourceBranch ?? false,
    isDraft,
    enabledPluginIds: init?.enabledPluginIds ?? defaultPluginIds,
  };
};

function TaskMilestoneCard({ milestone }: { milestone: MRCreateTaskMilestoneDetail }) {
  const tDetail = useTranslations('mr.detail');
  const statusLabels = {
    not_started: tDetail('milestoneStatusNotStarted'),
    in_progress: tDetail('milestoneStatusInProgress'),
    completed: tDetail('milestoneStatusCompleted'),
    expired: tDetail('milestoneStatusExpired'),
  };
  const tMrCreate = useTranslations('mergeRequests.mrCreateScreen');

  return (
    <div className={styles.taskMilestoneCard}>
      <div className={styles.taskMilestoneRow}>
        <span className={styles.taskMilestoneLabel}>{tMrCreate('taskMilestone.milestone')}</span>
        <div className={styles.taskMilestoneNameWrap}>
          <span className={styles.taskMilestoneName}>{milestone.name}</span>
          <span className={styles.taskMilestoneStatus}>{statusLabels[milestone.status]}</span>
        </div>
      </div>
      <div className={styles.taskMilestoneRow}>
        <span className={styles.taskMilestoneLabel}>{tMrCreate('taskMilestone.progress')}</span>
        <div className={styles.taskMilestoneProgressWrap}>
          <div className={styles.taskMilestoneProgressTrack}>
            <span
              className={styles.taskMilestoneProgressBar}
              style={{ width: `${milestone.progressPercent}%` }}
            />
          </div>
          <span className={styles.taskMilestoneValue}>{milestone.progressPercent}%</span>
        </div>
      </div>
      <div className={styles.taskMilestoneRow}>
        <span className={styles.taskMilestoneLabel}>{tMrCreate('taskMilestone.startDate')}</span>
        <span className={styles.taskMilestoneValue}>{formatDateOnly(milestone.startDate)}</span>
      </div>
      <div className={styles.taskMilestoneRow}>
        <span className={styles.taskMilestoneLabel}>{tMrCreate('taskMilestone.endDate')}</span>
        <div className={styles.taskMilestoneEndWrap}>
          <span className={styles.taskMilestoneValue}>{formatDateOnly(milestone.endDate)}</span>
          {milestone.overdueDays && milestone.overdueDays > 0 ? (
            <span className={styles.taskMilestoneOverdue}>{tDetail('milestoneStatusExpired')}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function BranchCommitCard({ loading, commit }: { loading: boolean; commit?: MRCreateCommitSummary }) {
  const tCommon = useTranslations('common');
  const tMrCreate = useTranslations('mergeRequests.mrCreateScreen');

  if (loading) {
    return (
      <div className={styles.commitPlaceholder}>
        <Space>
          <Spin size="small" />
          <span>{tMrCreate('commitCard.syncingBranchInfo')}</span>
        </Space>
      </div>
    );
  }

  if (!commit) {
    return (
      <div className={styles.commitPlaceholder}>
        {tMrCreate('commitCard.selectBranchForLatestCommit')}
      </div>
    );
  }

  const status = commit.pipelineStatus;
  const displaySha = commit.shortSha || commit.sha?.slice(0, 8) || '';
  const copySha = commit.sha || '';
  const relativeAuthoredAt = commit.authoredAt ? getRelativeTime(commit.authoredAt, tCommon) : '-';
  const authorInitial = commit.authorName.trim().charAt(0) || '?';
  const handleCopySha = async () => {
    if (!copySha) return;
    const ok = await copyToClipboard(copySha);
    if (ok) {
      void message.success(tMrCreate('commitCard.copyHashSuccess'));
    } else {
      void message.error(tMrCreate('commitCard.copyHashFailed'));
    }
  };

  return (
    <div className={styles.commitCard}>
      <div className={styles.commitMainRow}>
        <Avatar size={36} src={commit.authorAvatarUrl} className={styles.commitAvatar}>
          {authorInitial}
        </Avatar>
        <div className={styles.commitTextBlock}>
          <div className={styles.commitHeader}>{commit.title}</div>
          <div className={styles.commitAuthorRow}>
            <span className={styles.commitAuthor}>{tMrCreate('commitCard.author', { name: commit.authorName })}</span>
            <span className={styles.commitAuthor}>{relativeAuthoredAt}</span>
          </div>
        </div>
      </div>

      <div className={styles.commitMetaRow}>
        <div className={styles.commitMetaLeft}>
          {status ? <PipelineStatusTag status={status} className={styles.commitPipelineTag} /> : null}
        </div>
        <div className={styles.commitMetaRight}>
          {commit.tag ? <ShiTagLabel type="tag" value={commit.tag} className={styles.commitTagLabel} /> : null}
          {displaySha ? (
            <div className={styles.commitButtonComplex}>
              <span className={styles.commitHash}>{displaySha}</span>
              <button
                type="button"
                className={styles.commitCopyBtn}
                aria-label={tMrCreate('aria.copySha')}
                onClick={() => {
                  void handleCopySha();
                }}
              >
                <CopyOutlined style={{ fontSize: 12 }} />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export interface MRCreateScreenProps {
  data?: MRCreateScreenData;
  actions: MRCreateScreenActions;
  loadPayload?: MRCreateLoadPayload;
}

type TaskSelectOption = {
  value: string;
  label: string;
  kind: 'project' | 'task';
  projectId: number;
  searchText?: string;
};

const emptyMRCreateScreenData: MRCreateScreenData = {
  sourceBranches: [],
  targetBranches: [],
  reviewerOptions: [],
  taskOptions: [],
  pluginOptions: [],
  branchPairRules: [],
  titleMinLength: 2,
  titleMaxLength: 50,
  initialValues: {
    sourceBranch: '',
    targetBranch: '',
    title: '',
    description: '',
    approverIds: [],
    deleteSourceBranch: false,
    isDraft: false,
    enabledPluginIds: [],
  },
};

export default function MRCreateScreen({ data, actions, loadPayload }: MRCreateScreenProps) {
  const tCommon = useTranslations('common');
  const tMrCreate = useTranslations('mergeRequests.mrCreateScreen');
  const tDetail = useTranslations('mr.detail');
  const { token } = theme.useToken();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [loadedData, setLoadedData] = useState<MRCreateScreenData | null>(data ?? null);
  const [isLoadingForm, setIsLoadingForm] = useState(
    Boolean(!data && loadPayload && actions.onLoadForm),
  );
  const [hasLoadError, setHasLoadError] = useState(false);
  const resolvedData = useMemo<MRCreateScreenData>(
    () => loadedData ?? data ?? emptyMRCreateScreenData,
    [data, loadedData],
  );
  const createStyleVars = useMemo<MRCreateStyleVars>(() => ({
    '--mr-create-page-bg': token.colorBgLayout,
    '--mr-create-surface': token.colorBgContainer,
    '--mr-create-surface-muted': token.colorFillAlter ?? token.colorBgLayout,
    '--mr-create-surface-subtle': token.colorBgElevated ?? token.colorBgContainer,
    '--mr-create-border': token.colorBorder,
    '--mr-create-border-hover': token.colorBorder,
    '--mr-create-text': token.colorText,
    '--mr-create-text-secondary': token.colorTextSecondary,
    '--mr-create-text-tertiary': token.colorTextTertiary ?? token.colorTextSecondary,
    '--mr-create-primary': token.colorPrimary,
    '--mr-create-primary-bg': token.colorPrimaryBg,
    '--mr-create-primary-hover': token.colorPrimaryHover ?? token.colorPrimary,
    '--mr-create-primary-active': token.colorPrimaryActive ?? token.colorPrimary,
    '--mr-create-primary-text': token.colorTextLightSolid,
    '--mr-create-warning': token.colorWarning,
    '--mr-create-warning-bg': token.colorWarningBg ?? token.colorFillAlter,
    '--mr-create-error': token.colorError,
  }), [token]);
  const initialValues = useMemo(() => normalizeInitialValues(resolvedData), [resolvedData]);
  const initialApproverIdsKey = useMemo(
    () => initialValues.approverIds.join('\u0000'),
    [initialValues.approverIds],
  );
  const initialEnabledPluginIdsKey = useMemo(
    () => initialValues.enabledPluginIds.join('\u0000'),
    [initialValues.enabledPluginIds],
  );
  const stableInitialApproverIds = useMemo(
    () => (initialApproverIdsKey ? initialApproverIdsKey.split('\u0000') : []),
    [initialApproverIdsKey],
  );
  const stableInitialEnabledPluginIds = useMemo(
    () => (initialEnabledPluginIdsKey ? initialEnabledPluginIdsKey.split('\u0000') : []),
    [initialEnabledPluginIdsKey],
  );

  const [sourceBranch, setSourceBranch] = useState(initialValues.sourceBranch);
  const [targetBranch, setTargetBranch] = useState(initialValues.targetBranch);
  const [title, setTitle] = useState(initialValues.title);
  const [description, setDescription] = useState(initialValues.description);
  const [approverIds, setApproverIds] = useState<string[]>(initialValues.approverIds);
  const [taskValue, setTaskValue] = useState<string | undefined>(initialValues.taskValue);
  const [deleteSourceBranch, setDeleteSourceBranch] = useState(initialValues.deleteSourceBranch);
  const [isDraft, setIsDraft] = useState(initialValues.isDraft);
  const [enabledPluginIds, setEnabledPluginIds] = useState<string[]>(initialValues.enabledPluginIds);
  const [taskSelectOpen, setTaskSelectOpen] = useState(false);
  const [taskSearchText, setTaskSearchText] = useState('');
  const [activeTaskProjectId, setActiveTaskProjectId] = useState<number | undefined>(undefined);
  const [searchedTaskProjectOptions, setSearchedTaskProjectOptions] = useState<TaskSelectOption[]>([]);
  const [searchedTaskOptions, setSearchedTaskOptions] = useState<MRCreateScreenData['taskOptions']>([]);
  const [selectedTaskProjectOption, setSelectedTaskProjectOption] = useState<TaskSelectOption | undefined>(undefined);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState<MRCreateTaskOption | undefined>(undefined);
  const [selectedTaskMilestone, setSelectedTaskMilestone] = useState<MRCreateTaskMilestoneDetail | undefined>(undefined);
  const [isTaskSearchLoading, setIsTaskSearchLoading] = useState(false);

  const [sourceLoading, setSourceLoading] = useState(false);
  const [targetLoading, setTargetLoading] = useState(false);
  const [branchActionError, setBranchActionError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [titleTouched, setTitleTouched] = useState(false);
  const allowNavigationRef = useRef(false);
  const leaveConfirmActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);
  const skipTaskSelectCloseRef = useRef(false);

  useEffect(() => {
    if (!data) {
      return;
    }
    setLoadedData(data);
    setHasLoadError(false);
    setIsLoadingForm(false);
  }, [data]);

  useEffect(() => {
    const onLoadForm = actions.onLoadForm;
    if (data || !onLoadForm || !loadPayload) {
      return;
    }

    let canceled = false;
    setLoadedData(null);
    setIsLoadingForm(true);
    setHasLoadError(false);

    onLoadForm(loadPayload, {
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
        setIsLoadingForm(false);
      });

    return () => {
      canceled = true;
    };
  }, [actions.onLoadForm, data, loadPayload]);

  useEffect(() => {
    setSourceBranch(initialValues.sourceBranch);
    setTargetBranch(initialValues.targetBranch);
    setTitle(initialValues.title);
    setDescription(initialValues.description);
    setApproverIds(stableInitialApproverIds);
    setTaskValue(initialValues.taskValue);
    setDeleteSourceBranch(initialValues.deleteSourceBranch);
    setIsDraft(initialValues.isDraft);
    setEnabledPluginIds(stableInitialEnabledPluginIds);
    setTaskSelectOpen(false);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setSelectedTaskProjectOption(undefined);
    setSelectedTaskDetail(undefined);
    setSelectedTaskMilestone(undefined);
    setIsTaskSearchLoading(false);
    setBranchActionError(null);
    setSubmitError(null);
    setSubmitAttempted(false);
    setTitleTouched(false);
  }, [
    initialApproverIdsKey,
    initialEnabledPluginIdsKey,
    initialValues.deleteSourceBranch,
    initialValues.description,
    initialValues.isDraft,
    initialValues.sourceBranch,
    initialValues.targetBranch,
    initialValues.taskValue,
    initialValues.title,
    stableInitialApproverIds,
    stableInitialEnabledPluginIds,
  ]);

  const titleMinLength = resolvedData.titleMinLength ?? 2;
  const titleMaxLength = resolvedData.titleMaxLength ?? 50;
  const repositoryCreatedLabel = resolvedData.repository?.createdAt
    ? tMrCreate('repository.createdLabel', { time: getRelativeTime(resolvedData.repository.createdAt, tCommon) })
    : tMrCreate('repository.createdAtMissing');

  const selectedSource = useMemo(
    () => resolvedData.sourceBranches.find((branch) => branch.value === sourceBranch),
    [resolvedData.sourceBranches, sourceBranch]
  );

  const selectedTarget = useMemo(
    () => resolvedData.targetBranches.find((branch) => branch.value === targetBranch),
    [resolvedData.targetBranches, targetBranch]
  );

  const titleCore = useMemo(() => stripDraftPrefix(title).trim(), [title]);

  const pairRule = useMemo(
    () => resolvedData.branchPairRules?.find(
      (rule) => rule.sourceBranch === sourceBranch && rule.targetBranch === targetBranch
    ),
    [resolvedData.branchPairRules, sourceBranch, targetBranch]
  );

  const sourceFieldError = submitAttempted && !sourceBranch
    ? tMrCreate('validation.sourceBranchRequired')
    : undefined;

  const targetFieldError = submitAttempted && !targetBranch
    ? tMrCreate('validation.targetBranchRequired')
    : undefined;

  const titleFieldError = useMemo(() => {
    if (!submitAttempted && !titleTouched) return undefined;

    if (titleCore.length === 0) {
      return tMrCreate('validation.titleRequired');
    }

    if (titleCore.length < titleMinLength) {
      return tMrCreate('validation.titleMinLength', { min: titleMinLength });
    }

    if (titleCore.length > titleMaxLength) {
      return tMrCreate('validation.titleMaxLength', { max: titleMaxLength });
    }

    return undefined;
  }, [submitAttempted, titleTouched, titleCore, titleMinLength, titleMaxLength, tMrCreate]);

  const sameBranchError = sourceBranch && targetBranch && sourceBranch === targetBranch
    ? tMrCreate('validation.sourceTargetDifferent')
    : undefined;

  const sameCommitError = useMemo(() => {
    const sourceCommitSha = selectedSource?.commit?.sha ?? selectedSource?.commit?.shortSha;
    const targetCommitSha = selectedTarget?.commit?.sha ?? selectedTarget?.commit?.shortSha;

    if (!sourceCommitSha || !targetCommitSha) {
      return undefined;
    }

    if (sourceCommitSha !== targetCommitSha) {
      return undefined;
    }

    return tMrCreate('validation.noChangesBetweenBranches');
  }, [
    selectedSource?.commit?.sha,
    selectedSource?.commit?.shortSha,
    selectedTarget?.commit?.sha,
    selectedTarget?.commit?.shortSha,
    tMrCreate,
  ]);

  const branchBlockingError = branchActionError || sameBranchError || sameCommitError || pairRule?.message || null;

  const knownPluginIds = useMemo(
    () => new Set(resolvedData.pluginOptions.map((plugin) => plugin.id)),
    [resolvedData.pluginOptions]
  );

  const normalizedPluginIds = useMemo(
    () => enabledPluginIds.filter((pluginId) => knownPluginIds.has(pluginId)),
    [enabledPluginIds, knownPluginIds]
  );

  const mergedTaskOptions = useMemo(
    () => Array.from(
      new Map(
        [...resolvedData.taskOptions, ...searchedTaskOptions].map((task) => [task.value, task] as const),
      ).values(),
    ),
    [resolvedData.taskOptions, searchedTaskOptions],
  );

  const selectedTask = useMemo(
    () => mergedTaskOptions.find((task) => task.value === taskValue) ?? selectedTaskDetail,
    [mergedTaskOptions, selectedTaskDetail, taskValue],
  );

  const defaultTaskProjectOptions = useMemo<TaskSelectOption[]>(
    () => Array.from(
      new Map(
        resolvedData.taskOptions.map((task) => [
          task.projectId,
          {
            value: `project:${String(task.projectId)}`,
            label: task.projectLabel,
            kind: 'project' as const,
            projectId: task.projectId,
          },
        ]),
      ).values(),
    ),
    [resolvedData.taskOptions],
  );
  const taskProjectOptions = useMemo<TaskSelectOption[]>(
    () => (searchedTaskProjectOptions.length > 0 ? searchedTaskProjectOptions : defaultTaskProjectOptions),
    [defaultTaskProjectOptions, searchedTaskProjectOptions],
  );

  const taskOptionsByProject = useMemo(
    () => new Map(
      taskProjectOptions.map((projectOption) => [
        projectOption.projectId,
        resolvedData.taskOptions
          .filter((task) => task.projectId === projectOption.projectId)
          .map((task) => ({
            value: `task:${task.value}`,
            label: task.label,
            kind: 'task' as const,
            projectId: task.projectId,
            searchText: task.searchText,
          })),
      ]),
    ),
    [resolvedData.taskOptions, taskProjectOptions],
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
    ].map((option) => [option.value, option.label] as const),
  ), [mergedTaskOptions, selectedTaskProjectOption, taskProjectOptions]);

  const taskSelectPopupTitle = typeof activeTaskProjectId === 'number'
    ? tMrCreate('ticket.popupTitle.ticket')
    : tMrCreate('ticket.popupTitle.project');

  const resolvedSelectedTaskMilestone = selectedTaskMilestone
    ?? selectedTaskDetail?.milestone
    ?? selectedTask?.milestone;
  const reviewerTagLabelByValue = useMemo(
    () => new Map(
      resolvedData.reviewerOptions.map((option) => [
        String(option.value),
        option.tagLabel ?? String(option.label),
      ] as const),
    ),
    [resolvedData.reviewerOptions],
  );
  const approverHelpText = tDetail(getMrApproverHelpKey({ createType: loadPayload?.mrCreateType }));

  const currentValues = useMemo<MRCreateFormValues>(() => ({
    sourceBranch,
    targetBranch,
    title: (isDraft ? applyDraftPrefix(title) : stripDraftPrefix(title)).trim(),
    description,
    approverIds,
    taskValue,
    deleteSourceBranch,
    isDraft,
    enabledPluginIds: normalizedPluginIds,
  }), [
    sourceBranch,
    targetBranch,
    title,
    description,
    approverIds,
    taskValue,
    deleteSourceBranch,
    isDraft,
    normalizedPluginIds,
  ]);

  const isDirty = useMemo(
    () => toSnapshot(currentValues) !== toSnapshot(initialValues),
    [currentValues, initialValues]
  );

  const hasUnsavedChanges = useCallback(() => isDirty, [isDirty]);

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
      setSubmitError(getErrorMessage(error, tMrCreate('error.pageNavigationFailed')));
    });
  }, [tMrCreate]);

  useUnsavedChangesGuard({
    hasUnsavedChanges,
    allowNavigationRef,
    interactionBoundaryRef: rootRef,
    openLeaveConfirm,
    popState: {
      mode: 'historyBack',
      stateKey: 'mrCreateUnsavedGuard',
    },
  });

  const hasRequiredFields = sourceBranch.length > 0
    && targetBranch.length > 0
    && titleCore.length > 0;

  const hasTitleLengthIssue = titleCore.length > 0
    && (titleCore.length < titleMinLength || titleCore.length > titleMaxLength);
  const descriptionCounterLabel = getMrTextCounterLabel(description, MR_DESCRIPTION_LIMIT);
  const isDescriptionOverLimit = isMrTextOverLimit(description, MR_DESCRIPTION_LIMIT);

  const createDisabled = createSubmitting
    || sourceLoading
    || targetLoading
    || Boolean(resolvedData.repositoryErrorMessage)
    || !hasRequiredFields
    || hasTitleLengthIssue
    || isDescriptionOverLimit
    || Boolean(branchBlockingError);

  const handleSourceChange = async (nextValue: string) => {
    setSourceBranch(nextValue);
    setBranchActionError(null);
    setSourceLoading(true);
    try {
      const nextData = await actions.onChangeSourceBranch(nextValue);
      if (nextData) {
        setLoadedData(nextData);
      }
    } catch (error) {
      setBranchActionError(getErrorMessage(
        error,
        tMrCreate('error.branchNotFound'),
      ));
    } finally {
      setSourceLoading(false);
    }
  };

  const handleTargetChange = async (nextValue: string) => {
    setTargetBranch(nextValue);
    setBranchActionError(null);
    setTargetLoading(true);
    try {
      const nextData = await actions.onChangeTargetBranch(nextValue);
      if (nextData) {
        setLoadedData(nextData);
      }
    } catch (error) {
      setBranchActionError(getErrorMessage(
        error,
        tMrCreate('error.branchNotFound'),
      ));
    } finally {
      setTargetLoading(false);
    }
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(constrainMrCreateTitle(nextTitle, titleMaxLength));
    setIsDraft(hasDraftPrefix(nextTitle));
  };

  const handleCreate = async () => {
    setSubmitAttempted(true);
    setTitleTouched(true);
    setSubmitError(null);

    if (createDisabled || sourceFieldError || targetFieldError || titleFieldError) {
      return;
    }

    setCreateSubmitting(true);
    try {
      allowNavigationRef.current = true;
      await actions.onCreate(currentValues);
    } catch (error) {
      allowNavigationRef.current = false;
      message.error(getErrorMessage(error, tMrCreate('error.createFailed')));
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleCancelClick = () => {
    if (isDirty) {
      openLeaveConfirm(async () => {
        await actions.onCancel(currentValues);
      });
      return;
    }

    void actions.onCancel(currentValues).catch((error: unknown) => {
      setSubmitError(getErrorMessage(error, tMrCreate('error.cancelFailed')));
    });
  };

  const handleRetryLoadForm = async () => {
    if (!actions.onLoadForm || !loadPayload || isLoadingForm) {
      return;
    }

    setIsLoadingForm(true);
    setHasLoadError(false);
    try {
      const nextData = await actions.onLoadForm(loadPayload, {
        onUpdate: setLoadedData,
        onComplete: setLoadedData,
      });
      if (nextData) {
        setLoadedData(nextData);
      }
    } catch {
      setHasLoadError(true);
    } finally {
      setIsLoadingForm(false);
    }
  };

  const handleTaskSelectOpenChange = (open: boolean) => {
    if (!open && skipTaskSelectCloseRef.current) {
      skipTaskSelectCloseRef.current = false;
      return;
    }

    skipTaskSelectCloseRef.current = false;
    setTaskSelectOpen(open);
    if (!open) {
      setTaskSearchText('');
      setSearchedTaskProjectOptions([]);
      setSearchedTaskOptions([]);
      setIsTaskSearchLoading(false);
    }
  };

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
    const searchKeyword = taskSearchText.trim();
    const onSearchTaskProjects = actions.onSearchTaskProjects;
    const onSearchTasks = actions.onSearchTasks;

    if (!taskSelectOpen || searchKeyword.length === 0) {
      setSearchedTaskProjectOptions([]);
      setSearchedTaskOptions([]);
      setIsTaskSearchLoading(false);
      return;
    }

    let canceled = false;
    setIsTaskSearchLoading(true);

    const timer = window.setTimeout(() => {
      if (typeof activeTaskProjectId === 'number') {
        if (!onSearchTasks) {
          setSearchedTaskOptions([]);
          setIsTaskSearchLoading(false);
          return;
        }

        onSearchTasks({
          keyword: searchKeyword,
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

      if (!onSearchTaskProjects) {
        setSearchedTaskProjectOptions([]);
        setIsTaskSearchLoading(false);
        return;
      }

      onSearchTaskProjects(searchKeyword)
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

  useEffect(() => {
    if (!taskValue) {
      setSelectedTaskDetail(undefined);
      setSelectedTaskMilestone(undefined);
      return;
    }

    const matchedTask = mergedTaskOptions.find((task) => task.value === taskValue);
    if (matchedTask) {
      setSelectedTaskDetail(matchedTask);
      setSelectedTaskMilestone(matchedTask.milestone);
    }
  }, [mergedTaskOptions, taskValue]);

  useEffect(() => {
    const onResolveTaskMilestone = actions.onResolveTaskMilestone;

    if (!taskValue || !onResolveTaskMilestone) {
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
        // Keep the local milestone snapshot if backend re-fetch fails.
      });

    return () => {
      canceled = true;
    };
  }, [actions.onResolveTaskMilestone, taskValue]);

  const taskSelectNotFoundContent = isTaskSearchLoading
    ? (
      activeTaskProjectId
        ? tMrCreate('ticket.search.loadingTicket')
        : tMrCreate('ticket.search.loadingProject')
    )
    : taskSearchText.trim().length > 0
      ? (
        activeTaskProjectId
          ? tMrCreate('ticket.search.emptySearchedTicket')
          : tMrCreate('ticket.search.emptySearchedProject')
      )
      : (
        activeTaskProjectId
          ? tMrCreate('ticket.search.emptyAvailableTicket')
          : tMrCreate('ticket.search.emptyAvailableProject')
      );

  const clearTaskSelection = () => {
    setTaskValue(undefined);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setSelectedTaskProjectOption(undefined);
    setSelectedTaskDetail(undefined);
    setSelectedTaskMilestone(undefined);
  };

  const handleTaskOptionSelect = (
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
      skipTaskSelectCloseRef.current = true;
      setActiveTaskProjectId(option.projectId);
      setSelectedTaskProjectOption({
        value: `project:${String(option.projectId)}`,
        label: String(selectedValueLabel ?? option.label ?? `project:${String(option.projectId)}`),
        kind: 'project',
        projectId: option.projectId,
      });
      setTaskValue(undefined);
      setSelectedTaskDetail(undefined);
      setSelectedTaskMilestone(undefined);
      setTaskSearchText('');
      setSearchedTaskProjectOptions([]);
      setSearchedTaskOptions([]);
      return;
    }

    const normalizedValue = typeof selectedValue === 'object' && selectedValue !== null && 'value' in selectedValue
      ? String((selectedValue as { value?: unknown }).value ?? '')
      : String(selectedValue ?? '');

    const nextValue = normalizedValue.replace(/^task:/, '');
    const matchedTask = mergedTaskOptions.find((task) => task.value === nextValue)
      ?? searchedTaskOptions.find((task) => task.value === nextValue);
    setSelectedTaskProjectOption(undefined);
    if (matchedTask) {
      setSelectedTaskDetail(matchedTask);
      if (matchedTask.milestone) {
        setSelectedTaskMilestone(matchedTask.milestone);
      } else {
        void actions.onResolveTaskMilestone?.(nextValue).then((milestone) => {
          setSelectedTaskMilestone(milestone ?? undefined);
        }).catch(() => {});
      }
    }
    setTaskValue(nextValue || undefined);
    setTaskSearchText('');
    setActiveTaskProjectId(undefined);
    setSearchedTaskProjectOptions([]);
    setSearchedTaskOptions([]);
    setTaskSelectOpen(false);
  };

  const isRepositoryFavorited = Boolean(resolvedData.repository?.favorite);

  return (
    <div ref={rootRef} className={styles.root} style={createStyleVars}>
      <div className={`${styles.container} content-1604-fixed`}>
        <header className={styles.header}>
          <Title level={2} className={styles.pageTitle}>{tMrCreate('page.title')}</Title>
        </header>

        {isLoadingForm ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '56px 0' }}>
            <Spin size="large" />
          </div>
        ) : hasLoadError ? (
          <Empty image={(<RepositoryEmptyStateImage />)} description={tMrCreate('page.loadFailed')}>
            <Button onClick={() => void handleRetryLoadForm()}>
              {tCommon('retry')}
            </Button>
          </Empty>
        ) : (
          <>
            <div className={styles.layout}>
              <section className={`${styles.panel} ${styles.leftPanel}`}>
                <Form layout="vertical" component={false}>
                  <div className={styles.sectionCard}>
                    <Form.Item
                      label={tMrCreate('form.selectedRepository')}
                      colon={false}
                      className={`${styles.fieldTitleFormItem} ${styles.sectionTitle}`}
                    >
                      {resolvedData.repository ? (
                        <div className={styles.repositoryCard}>
                          <div className={styles.repositoryMainRow}>
                            <div className={styles.repositoryMainLeft}>
                              <ShiIcon_Git variant="repository" size={36} iconSize={18} />
                              <div>
                                <Title level={5} className={styles.repositoryName}>
                                  {resolvedData.repository.name}
                                </Title>
                              </div>
                            </div>

                            <div className={styles.repositoryMainRight}>
                              <span className={styles.repositorySummaryItem}>{repositoryCreatedLabel}</span>
                              <span className={styles.repositorySummaryItem}>
                                <BranchesOutlined className={styles.repositorySummaryIcon} />
                                <span>{resolvedData.repository.branchCount ?? 0}</span>
                              </span>
                              <span className={styles.repositorySummaryItem}>
                                <PullRequestOutlined className={styles.repositorySummaryIcon} />
                                <span>{resolvedData.repository.mergeRequestCount ?? 0}</span>
                              </span>

                              <span
                                className={styles.repositoryStar}
                                aria-label={tMrCreate('aria.favorite')}
                              >
                                <ShiListElementStar
                                  active={isRepositoryFavorited}
                                  size={16}
                                  inactiveColor={token.colorTextSecondary}
                                  activeColor={token.colorPrimary}
                                />
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <Alert type="warning" showIcon title={tMrCreate('form.selectedRepositoryEmpty')} />
                      )}

                      {resolvedData.repositoryErrorMessage ? (
                        <div style={{ marginTop: 12 }}>
                          <Alert type="error" showIcon title={resolvedData.repositoryErrorMessage} />
                        </div>
                      ) : null}
                    </Form.Item>
                  </div>

                  <div className={styles.sectionCard}>
                    <div className={styles.branchGrid}>
                      <div>
                        <Form.Item
                          label={tMrCreate('form.sourceBranch')}
                          required
                          colon={false}
                          className={`${styles.fieldTitleFormItem} ${styles.fieldLabel}`}
                        >
                          <Select
                            showSearch={{ optionFilterProp: 'label' }}
                            placeholder={tMrCreate('form.branchSelectPlaceholder')}
                            className={styles.sidebarSelect}
                            classNames={sidebarSelectClassNames}
                            getPopupContainer={getSelectPopupContainer}
                            value={sourceBranch || undefined}
                            status={sourceFieldError ? 'error' : undefined}
                            options={resolvedData.sourceBranches.map((branch) => ({
                              value: branch.value,
                              label: branch.label,
                              disabled: branch.disabled,
                            }))}
                            onChange={(value) => {
                              void handleSourceChange(value);
                            }}
                          />
                          {sourceFieldError ? <div className={styles.errorText}>{sourceFieldError}</div> : null}
                          <div style={{ marginTop: 8 }}>
                            <BranchCommitCard loading={sourceLoading} commit={selectedSource?.commit} />
                          </div>
                        </Form.Item>
                      </div>

                      <div>
                        <Form.Item
                          label={tMrCreate('form.targetBranch')}
                          required
                          colon={false}
                          className={`${styles.fieldTitleFormItem} ${styles.fieldLabel}`}
                        >
                          <Select
                            showSearch={{ optionFilterProp: 'label' }}
                            placeholder={tMrCreate('form.branchSelectPlaceholder')}
                            className={styles.sidebarSelect}
                            classNames={sidebarSelectClassNames}
                            getPopupContainer={getSelectPopupContainer}
                            value={targetBranch || undefined}
                            status={targetFieldError ? 'error' : undefined}
                            options={resolvedData.targetBranches.map((branch) => ({
                              value: branch.value,
                              label: branch.label,
                              disabled: branch.disabled,
                            }))}
                            onChange={(value) => {
                              void handleTargetChange(value);
                            }}
                          />
                          {targetFieldError ? <div className={styles.errorText}>{targetFieldError}</div> : null}
                          <div style={{ marginTop: 8 }}>
                            <BranchCommitCard loading={targetLoading} commit={selectedTarget?.commit} />
                          </div>
                        </Form.Item>
                      </div>
                    </div>

                    {branchBlockingError ? (
                      <div style={{ marginTop: 12 }}>
                        <Alert type="error" showIcon title={branchBlockingError} />
                      </div>
                    ) : null}
                  </div>

                  <div className={styles.sectionCard}>
                    <Form.Item
                      label={(
                        <div className={styles.formItemLabelRow}>
                          <Text className={styles.formItemLabelText}>{tMrCreate('form.title')}</Text>
                          <span className={styles.titleCounter}>{titleCore.length}/{titleMaxLength}</span>
                        </div>
                      )}
                      required
                      colon={false}
                      className={`${styles.fieldTitleFormItem} ${styles.sectionTitle}`}
                    >
                      <Input
                        placeholder={tMrCreate('form.titlePlaceholder')}
                        value={title}
                        maxLength={titleMaxLength}
                        status={titleFieldError ? 'error' : undefined}
                        onChange={(event) => {
                          handleTitleChange(event.target.value);
                        }}
                        onBlur={() => {
                          setTitleTouched(true);
                        }}
                      />
                      {titleFieldError ? <div className={styles.errorText}>{titleFieldError}</div> : null}
                    </Form.Item>
                  </div>

                  <div className={styles.sectionCard}>
                    <Form.Item
                      label={tMrCreate('form.description')}
                      colon={false}
                      className={`${styles.fieldTitleFormItem} ${styles.sectionTitle}`}
                    >
                      <MarkdownEditor
                        actions={{
                          onChange: (nextMarkdown) => {
                            setDescription((prev) => constrainMrTextLength(prev, nextMarkdown, MR_DESCRIPTION_LIMIT));
                          },
                        }}
                        value={description}
                        placeholder={tMrCreate('form.descriptionPlaceholder')}
                        maxLength={MR_DESCRIPTION_LIMIT}
                      />
                      <div className={`${styles.fieldCounter} ${isDescriptionOverLimit ? styles.fieldCounterError : ''}`}>
                        {descriptionCounterLabel}
                      </div>
                    </Form.Item>
                  </div>

                  <div className={styles.sectionCard}>
                    <Form.Item
                      label={tMrCreate('form.options')}
                      colon={false}
                      className={`${styles.fieldTitleFormItem} ${styles.sectionTitle}`}
                    >
                      <div className={styles.optionColumn}>
                        <Checkbox
                          checked={deleteSourceBranch}
                          onChange={(event) => {
                            setDeleteSourceBranch(event.target.checked);
                          }}
                        >
                          {tMrCreate('form.deleteSourceBranchAfterMerge')}
                        </Checkbox>
                      </div>
                    </Form.Item>
                  </div>
                </Form>
              </section>

              <aside className={`${styles.panel} ${styles.rightPanel}`}>
                <div className={styles.rightPanelCard}>
                  <Title level={5} className={styles.sidebarTitle} style={tertiaryTextStyle}>{tMrCreate('sidebar.basicInfo')}</Title>

                  <Form layout="vertical" component={false} className={styles.sidebarForm}>
                    <Form.Item
                      label={tMrCreate('sidebar.approver')}
                      colon={false}
                      className={`${styles.fieldTitleFormItem} ${styles.sidebarFieldBlock}`}
                    >
                      <Text className={styles.sidebarFieldHelp} style={tertiaryTextStyle}>{approverHelpText}</Text>
                      <Select
                        mode="multiple"
                        allowClear
                        showSearch={{ filterOption: matchesSelectSearch }}
                        maxTagCount="responsive"
                        placeholder={tMrCreate('sidebar.approverPlaceholder')}
                        className={styles.sidebarSelect}
                        classNames={sidebarSelectClassNames}
                        getPopupContainer={getSelectPopupContainer}
                        value={approverIds}
                        options={resolvedData.reviewerOptions}
                        tagRender={({ value, label, closable, onClose }) => (
                          <Tag
                            closable={closable}
                            onClose={onClose}
                            onMouseDown={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                            }}
                            style={{ marginInlineEnd: 4 }}
                          >
                            {reviewerTagLabelByValue.get(String(value)) ?? label}
                          </Tag>
                        )}
                        onChange={(value) => {
                          setApproverIds(value);
                        }}
                      />
                    </Form.Item>

                    <Form.Item
                      label={tMrCreate('sidebar.ticket')}
                      colon={false}
                      className={`${styles.fieldTitleFormItem} ${styles.sidebarFieldBlock}`}
                    >
                      {selectedTask ? (
                        <Select
                          allowClear
                          showSearch={{ searchValue: taskSearchText, filterOption: false, onSearch: setTaskSearchText }}
                          labelInValue
                          open={taskSelectOpen}
                          placeholder={tMrCreate('sidebar.ticketPlaceholder')}
                          className={styles.sidebarSelect}
                          classNames={sidebarSelectClassNames}
                          getPopupContainer={getSelectPopupContainer}
                          value={{ value: `task:${selectedTask.value}`, label: selectedTask.label }}
                          options={visibleTaskSelectOptions}
                          popupRender={(originNode) => (
                            <div className={styles.taskSelectPopup}>
                              <div className={styles.taskSelectPopupTitle}>{taskSelectPopupTitle}</div>
                              {originNode}
                            </div>
                          )}
                          disabled={resolvedData.isTaskOptionsLoading}
                          notFoundContent={taskSelectNotFoundContent}
                          onOpenChange={handleTaskSelectOpenChange}
                          onClear={clearTaskSelection}
                          onSelect={(selectedValue, option) => {
                            handleTaskOptionSelect(
                              selectedValue,
                              option as { kind?: 'project' | 'task'; projectId?: number },
                            );
                          }}
                        />
                      ) : (
                        <Select
                          mode="multiple"
                          allowClear
                          showSearch={{ searchValue: taskSearchText, filterOption: false, onSearch: setTaskSearchText }}
                          open={taskSelectOpen}
                          maxTagCount={1}
                          placeholder={tMrCreate('sidebar.ticketPlaceholder')}
                          className={styles.sidebarSelect}
                          classNames={sidebarSelectClassNames}
                          getPopupContainer={getSelectPopupContainer}
                          value={taskSelectValues}
                          options={visibleTaskSelectOptions}
                          popupRender={(originNode) => (
                            <div className={styles.taskSelectPopup}>
                              <div className={styles.taskSelectPopupTitle}>{taskSelectPopupTitle}</div>
                              {originNode}
                            </div>
                          )}
                          disabled={resolvedData.isTaskOptionsLoading}
                          notFoundContent={taskSelectNotFoundContent}
                          onOpenChange={handleTaskSelectOpenChange}
                          tagRender={({ value, closable, onClose }) => (
                            <span className={styles.taskSelectTag}>
                              <span>{taskSelectTagLabels.get(String(value)) ?? value}</span>
                              {closable && onClose ? (
                                <button
                                  type="button"
                                  className={styles.taskSelectTagClose}
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    onClose(event);
                                  }}
                                >
                                  x
                                </button>
                              ) : null}
                            </span>
                          )}
                          onClear={clearTaskSelection}
                          onDeselect={(value) => {
                            const normalizedValue = String(value);
                            if (normalizedValue.startsWith('project:')) {
                              setActiveTaskProjectId(undefined);
                              setTaskSearchText('');
                              setSearchedTaskProjectOptions([]);
                              setSearchedTaskOptions([]);
                              setSelectedTaskProjectOption(undefined);
                              return;
                            }

                            if (normalizedValue.startsWith('task:')) {
                              setTaskValue(undefined);
                              setTaskSearchText('');
                              setSearchedTaskOptions([]);
                            }
                          }}
                          onSelect={(selectedValue, option) => {
                            handleTaskOptionSelect(
                              selectedValue,
                              option as { kind?: 'project' | 'task'; projectId?: number },
                            );
                          }}
                        />
                      )}

                      {resolvedData.isTaskOptionsLoading ? (
                        <div className={styles.taskLoadingCard}>
                          <LoadingOutlined className={styles.taskLoadingIcon} />
                        </div>
                      ) : resolvedSelectedTaskMilestone ? (
                        <TaskMilestoneCard milestone={resolvedSelectedTaskMilestone} />
                      ) : null}
                    </Form.Item>

                    <div className={styles.sidebarDivider} />

                    <Form.Item
                      label={(
                        <Title
                          level={5}
                          className={styles.sidebarSectionTitle}
                          style={tertiaryTextStyle}
                        >
                          {tMrCreate('sidebar.pluginOptions')}
                        </Title>
                      )}
                      colon={false}
                      className={`${styles.fieldTitleFormItem} ${styles.sidebarSection}`}
                    >
                      {resolvedData.pluginOptions.length === 0 ? (
                        <Text type="secondary">{tMrCreate('sidebar.noPlugins')}</Text>
                      ) : (
                        resolvedData.pluginOptions.map((plugin) => {
                          const checked = normalizedPluginIds.includes(plugin.id);
                          return (
                            <div className={styles.sidebarPluginRow} key={plugin.id}>
                              <div className={styles.pluginText}>
                                <Text className={styles.pluginName}>{plugin.name}</Text>
                                {plugin.descriptionKey ? (
                                  <Text className={styles.pluginDescription} style={tertiaryTextStyle}>
                                    {tDetail(plugin.descriptionKey)}
                                  </Text>
                                ) : null}
                              </div>
                              <Switch
                                className={styles.sidebarPluginSwitch}
                                disabled={plugin.disabled}
                                checked={checked}
                                onChange={(nextChecked) => {
                                  setEnabledPluginIds((prev) => {
                                    if (nextChecked) {
                                      return Array.from(new Set([...prev, plugin.id]));
                                    }
                                    return prev.filter((pluginId) => pluginId !== plugin.id);
                                  });
                                }}
                              />
                              {plugin.warningKey ? (
                                <Text className={styles.pluginWarning} style={{ color: 'var(--mr-create-warning)' }}>
                                  {tDetail(plugin.warningKey)}
                                </Text>
                              ) : null}
                            </div>
                          );
                        })
                      )}
                    </Form.Item>
                  </Form>
                </div>

                {submitError ? <Alert type="error" showIcon title={submitError} /> : null}
              </aside>
            </div>

            <div className={styles.actionsBar}>
              <Button className={styles.formActionButton} onClick={handleCancelClick}>{tCommon('cancel')}</Button>
              <Button
                type="primary"
                className={styles.formActionButton}
                loading={createSubmitting}
                disabled={createDisabled}
                onClick={() => {
                  void handleCreate();
                }}
              >
                {tMrCreate('action.create')}
              </Button>
            </div>
          </>
        )}
      </div>

      <BasicModal
        open={isLeaveConfirmOpen}
        title={tMrCreate('leaveConfirm.title')}
        onCancel={handleLeaveConfirmClose}
        footer={(
          <>
            <BasicModal.CancelButton onClick={handleLeaveConfirmClose}>
              {tMrCreate('leaveConfirm.continueEditing')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton onClick={handleLeaveConfirmOk}>
              {tMrCreate('leaveConfirm.leave')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        <p>{tMrCreate('leaveConfirm.description')}</p>
      </BasicModal>
    </div>
  );
}
