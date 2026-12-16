'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  CheckCircleFilled,
  CheckOutlined,
} from '@ant-design/icons';
import { Button, Avatar, Card, Checkbox, Dropdown, Flex, Select, Switch, Tag, Typography, theme } from 'antd';
import { useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { gitlabHtmlSanitizeSchema } from '@/lib/markdown/gitlab-html-schema';
import { formatRelativeOrDate } from '@/lib/utils/date';
import ProfileAvatar from '@/components/common/profile-avatar';
import ReviewThreadList from '@/components/common/reviews/review-thread-list';
import type { ActivityObjectClickPayload } from '@/components/common/reviews/review-thread-list/types';
import CheckOutlinedSvg from '@/assets/icons/hddn/CheckOutlined.svg';
import CloseOutlinedSvg from '@/assets/icons/hddn/CloseOutlined.svg';
import DownOutlinedSvg from '@/assets/icons/hddn/DownOutlined.svg';
import ShiIconRinoAvatar24Svg from '@/assets/icons/hddn/ShiIconRinoAvatar24.svg';
import ShiIconStatusCompleteSvg from '@/assets/icons/hddn/ShiIconStatusComplete.svg';
import ShiIconStatusBlockedSvg from '@/assets/icons/hddn/ShiIconStatusBlocked.svg';
import ShiIconStatusMergedSvg from '@/assets/icons/hddn/ShiIconStatusMerged.svg';
import ShiIconUserCheckSvg from '@/assets/icons/hddn/ShiIconUserCheck.svg';
import ShiIcon_SecuritySeverityMarker from '@/components/common/shi-icon/security-severity-marker';
import ShiTagIdLabel from '@/components/common/shi-tag/id-label';
import { ShiTagBranchPair } from '@/components/common/shi-tag/labels';
import UpOutlinedSvg from '@/assets/icons/hddn/UpOutlined.svg';
import { PipelineStatusIcon } from '@/components/pipelines/common/pipeline-status';
import type { PipelineListItem } from '@/components/pipelines/pipeline-list-screen/types';
import type {
  MRCreateTaskOption,
} from '@/components/merge-requests/mr-create-screen/types';
import type {
  MergeRequestDetailData,
  MergeRequestLinkedMilestoneSummary,
  MergeRequestLinkedTicketSummary,
  SecuritySummary,
} from '../types';
import { buildPmsMilestoneDetailPath, buildPmsMilestoneQueryString } from '@/lib/projects/pms-milestone-route';
import { buildPmsTaskDetailPath, buildPmsTicketQueryString } from '@/lib/projects/pms-ticket-route';
import { resolveTicketLinkDisplayState } from '@/lib/merge-requests/ticket-link-display-state';
import { MR_DESCRIPTION_LIMIT, MR_TEXT_LIMIT, getMrTextCounterLabel, isMrTextOverLimit } from '@/lib/text-limit';
import styles from '../mr-detail-screen.module.css';

const { Text } = Typography;
const MarkdownEditor = dynamic(() => import('@/components/common/markdown-editor'), {
  ssr: false,
});

const SecurityPanelIcon = () => (
  <span
    aria-hidden="true"
    style={{
      width: 24,
      height: 24,
      display: 'inline-block',
      boxShadow: 'none',
      flexShrink: 0,
      lineHeight: 0,
    }}
  >
    <ShiIconRinoAvatar24Svg aria-hidden="true" style={{ width: 24, height: 24, display: 'block' }} />
  </span>
);

const MergeBlockedStatusIcon = () => (
  <ShiIconStatusBlockedSvg className={styles.mergeBlockedStatusIcon} />
);

const MergeCompleteStatusIcon = () => (
  <ShiIconStatusCompleteSvg className={styles.mergeCompleteStatusIcon} />
);

const MergeMergedStatusIcon = () => (
  <ShiIconStatusMergedSvg className={styles.mergeMergedStatusIcon} />
);

const ApprovalPanelHeaderIcon = ({
  approvalPanelState,
}: {
  approvalPanelState: OverviewTabProps['approvalPanelState'];
}) => {
  if (approvalPanelState === 'approvedBeforeMerge' || approvalPanelState === 'approvedAfterMerge') {
    return <CheckOutlinedSvg className={`${styles.approvalHeadIcon} ${styles.approvalHeadIconApproved}`} />;
  }

  if (approvalPanelState === 'rejected') {
    return <CloseOutlinedSvg className={`${styles.approvalHeadIcon} ${styles.approvalHeadIconRejected}`} />;
  }

  return <ShiIconUserCheckSvg className={`${styles.approvalHeadIcon} ${styles.approvalHeadIconPending}`} />;
};

const SECURITY_LEVELS = ['critical', 'veryHigh', 'high', 'medium', 'low', 'veryLow'] as const;
const EMPTY_SECURITY_SEVERITY_COUNTS = {
  critical: 0,
  veryHigh: 0,
  high: 0,
  medium: 0,
  low: 0,
  veryLow: 0,
} as const;

type TranslateFn = (key: string, values?: Record<string, string | number>) => string;
type SelectOption = { label: string; value: string };
type TaskSelectOption = {
  value: string;
  label: string;
  kind: 'project' | 'task';
  projectId: number;
  searchText?: string;
};
type ActivityFilterOption = { label: string; value: string };
type ApprovalEntryView = {
  key: string;
  name: string;
  avatarUrl?: string;
  state: 'pending' | 'approved' | 'rejected';
  isCurrentUser: boolean;
  actionKind?: 'notify' | 'rejectReason';
};

const PLUGIN_LABEL_MAP: Record<string, string> = {
  rinoSec: 'RinoBot',
  eCams: 'eCAMs',
  mattermost: 'Mattermost',
  bxmCheck: 'BXM',
  aiAssistants: 'Tech AI',
};

const PLUGIN_DESC_I18N_KEY_MAP: Record<string, string> = {
  aiAssistants: 'detail.pluginDescAiReview',
  rinoSec: 'detail.pluginDescJikirino',
  eCams: 'detail.pluginDescEcams',
  mattermost: 'detail.pluginDescMattermost',
  bxmCheck: 'detail.pluginDescApi',
};

const PLUGIN_WARNING_I18N_KEY_MAP: Record<string, string> = {
  aiAssistants: 'detail.pluginWarningAiReview',
};

const getEditPopupContainer = (triggerNode: HTMLElement) =>
  triggerNode.parentElement ?? triggerNode.ownerDocument?.body ?? document.body;

export interface OverviewTabProps {
  t: TranslateFn;
  isEditing: boolean;
  isEditModeOnly?: boolean;
  descriptionDraft: string;
  onDescriptionChange: (value: string) => void;
  mergeOptionsTitle: string;
  approvedByCurrentUser: boolean;
  isApproving: boolean;
  onHeaderApprove?: () => void;
  onHeaderCancelApproval?: () => void;
  onNotifyApprovalRequest?: () => void;
  onJumpToRejectReason?: () => void;
  onCancelApproval?: () => void;
  approvalSummaryLabel: string;
  approvalDescription?: string;
  approvalEntries: ApprovalEntryView[];
  approvalPanelState: 'pending' | 'approvedBeforeMerge' | 'approvedAfterMerge' | 'rejected';
  showMergeStatusPanel?: boolean;
  mergePanelState: 'blocked' | 'rebase' | 'ready' | 'merged';
  mergeStatusTitle: string;
  mergeStatusHint?: string;
  isTestApplyTarget: boolean;
  canTestApplyNow: boolean;
  testApplyBlockedReasons: string[];
  isMergeBlockedByConflict: boolean;
  canMergeNow: boolean;
  canCurrentUserMerge: boolean;
  isMerging: boolean;
  rebaseActionDisabled: boolean;
  isRebasing: boolean;
  onRebase: () => void;
  onOpenConflictGuide?: () => void;
  deleteSourceBranchAfterMerge: boolean;
  onDeleteSourceBranchAfterMergeChange: (checked: boolean) => void;
  onMerge: () => void;
  mergedByUserName?: string;
  mergedAt?: string;
  mergeDetailText?: string;
  activitySectionId?: string;
  activitySummaryLabel: string;
  activityBulkActionLabel: string;
  activityFilterOptions: ActivityFilterOption[];
  selectedActivityFilters: string[];
  onToggleActivityFilter: (value: string) => void;
  onToggleAllActivityFilters: () => void;
  threads: MergeRequestDetailData['ui']['threads'];
  inlineDiffContextByThreadId: MergeRequestDetailData['ui']['inlineDiffContextByThreadId'];
  activeThreadId: number | null;
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onApproveWithComment?: () => void;
  onRejectWithComment?: () => void;
  approvalComposerPromptActive?: boolean;
  approvalComposerPromptMessage?: string;
  rejectWithCommentDisabled?: boolean;
  onCancel: () => void;
  canSubmit: boolean;
  canSubmitApprovalAction: boolean;
  onReply: (threadId: number) => void;
  onEditReview: (threadId: number, reviewId: number) => void;
  currentUserCandidateIds?: string[];
  collapseLabel?: string;
  expandLabel?: string;
  commentInputPlaceholder?: string;
  mrInfoSeq?: number;
  linkedTicketSummary?: MergeRequestLinkedTicketSummary;
  linkedMilestoneSummary?: MergeRequestLinkedMilestoneSummary;
  submitLabel?: string;
  selectOptions: SelectOption[];
  reviewerSelection: string[];
  reviewerHelpText?: string;
  onReviewerSelectionChange: (values: string[]) => void;
  selectedTask?: MRCreateTaskOption;
  taskSelectOpen: boolean;
  taskSearchText: string;
  taskSelectValues: string[];
  taskSelectTagLabels: Map<string, string>;
  visibleTaskSelectOptions: TaskSelectOption[];
  taskSelectPopupTitle: string;
  taskSelectNotFoundContent: ReactNode;
  onTaskSelectOpenChange: (open: boolean) => void;
  onTaskSearchChange: (value: string) => void;
  onTaskClear: () => void;
  onTaskDeselect: (value: string) => void;
  onTaskSelect: (
    selectedValue: unknown,
    option: { kind?: 'project' | 'task'; projectId?: number },
  ) => void;
  onCancelEdit?: () => void;
  onSaveEdit?: () => void;
  cancelEditLabel?: string;
  saveEditLabel?: string;
  isEditSaving?: boolean;
  isEditSaveDisabled?: boolean;
  pluginKeys: string[];
  pluginSettings: Record<string, boolean>;
  onPluginSettingChange: (pluginKey: string, enabled: boolean) => void;
  latestPipeline?: PipelineListItem | null;
  onSelectPipeline?: (pipelineIid: string, branchName?: string) => void;
  sourceBranch?: string;
  targetBranch?: string;
  securitySummary?: SecuritySummary | null;
  onViewSecurityResult?: () => void;
  reviewComposerFocusSignal?: number;
  onActivityObjectClick?: (payload: ActivityObjectClickPayload) => Promise<void> | void;
}

export default function OverviewTab({
  t,
  isEditing,
  isEditModeOnly = false,
  descriptionDraft,
  onDescriptionChange,
  mergeOptionsTitle,
  approvedByCurrentUser,
  isApproving,
  onHeaderApprove,
  onHeaderCancelApproval,
  onNotifyApprovalRequest,
  onJumpToRejectReason,
  onCancelApproval,
  approvalSummaryLabel,
  approvalDescription,
  approvalEntries,
  approvalPanelState,
  showMergeStatusPanel = true,
  mergePanelState,
  mergeStatusTitle,
  mergeStatusHint,
  isTestApplyTarget,
  canTestApplyNow,
  testApplyBlockedReasons,
  isMergeBlockedByConflict,
  canMergeNow,
  canCurrentUserMerge,
  isMerging,
  rebaseActionDisabled,
  isRebasing,
  onRebase,
  onOpenConflictGuide,
  deleteSourceBranchAfterMerge,
  onDeleteSourceBranchAfterMergeChange,
  onMerge,
  mergedByUserName,
  mergedAt,
  mergeDetailText,
  activitySectionId,
  activitySummaryLabel,
  activityBulkActionLabel,
  activityFilterOptions,
  selectedActivityFilters,
  onToggleActivityFilter,
  onToggleAllActivityFilters,
  threads,
  inlineDiffContextByThreadId,
  activeThreadId,
  draft,
  onDraftChange,
  onSubmit,
  onApproveWithComment,
  onRejectWithComment,
  approvalComposerPromptActive = false,
  approvalComposerPromptMessage,
  rejectWithCommentDisabled = false,
  onCancel,
  canSubmit,
  canSubmitApprovalAction,
  onReply,
  onEditReview,
  currentUserCandidateIds,
  collapseLabel,
  expandLabel,
  commentInputPlaceholder,
  mrInfoSeq,
  linkedTicketSummary,
  linkedMilestoneSummary,
  submitLabel,
  selectOptions,
  reviewerSelection,
  reviewerHelpText,
  onReviewerSelectionChange,
  selectedTask,
  taskSelectOpen,
  taskSearchText,
  taskSelectValues,
  taskSelectTagLabels,
  visibleTaskSelectOptions,
  taskSelectPopupTitle,
  taskSelectNotFoundContent,
  onTaskSelectOpenChange,
  onTaskSearchChange,
  onTaskClear,
  onTaskDeselect,
  onTaskSelect,
  onCancelEdit,
  onSaveEdit,
  cancelEditLabel,
  saveEditLabel,
  isEditSaving = false,
  isEditSaveDisabled = false,
  pluginKeys,
  pluginSettings,
  onPluginSettingChange,
  latestPipeline,
  onSelectPipeline,
  sourceBranch,
  targetBranch,
  securitySummary,
  onViewSecurityResult,
  reviewComposerFocusSignal,
  onActivityObjectClick,
}: OverviewTabProps) {
  const { token } = theme.useToken();
  const tCommon = useTranslations('common');
  const tSecurity = useTranslations('repository.securityPage');
  const activityFilterValueSet = new Set(selectedActivityFilters);
  const pluginEntries = Object.entries(pluginSettings);
  const pluginOptionEntries =
    pluginEntries.length > 0
      ? pluginEntries
      : pluginKeys.map((pluginKey) => [pluginKey, true] as [string, boolean]);
  const sidebarSelectClassName = styles.sidebarSelect;
  const shouldShowSecurityPanel = Boolean(pluginSettings?.rinoSec);
  const shouldRenderTestApplyPanel = !isEditModeOnly && isTestApplyTarget && mergePanelState !== 'merged';
  const [isApprovalCollapsed, setIsApprovalCollapsed] = useState(false);

  useEffect(() => {
    setIsApprovalCollapsed(false);
  }, [approvalDescription, approvalPanelState, approvalSummaryLabel]);

  const reviewerSectionLabel = t('detail.reviewerLabel').replace(/^\*\s*/, '');
  const ticketSectionLabel = t('detail.ticketLabel');
  const selectedIssueOption = selectedTask
    ? { value: `task:${selectedTask.value}`, label: selectedTask.label }
    : undefined;
  const { organizationCode } = useParams<{ organizationCode: string }>();
  const pmsId = selectedTask?.projectId;
  const ticketQuery = buildPmsTicketQueryString({ pmsId, taskId: selectedTask?.taskId, mrInfoSeq });
  const milestoneQuery = buildPmsMilestoneQueryString({ pmsId });
  const resolvedLinkedMilestoneSummary = linkedMilestoneSummary;
  const ticketDisplayState = resolveTicketLinkDisplayState({
    ticketSummary: linkedTicketSummary,
    milestoneSummary: linkedMilestoneSummary,
    emptyLabel: t('detail.linkedIssueEmpty'),
  });
  const milestoneStatusLabelMap: Record<NonNullable<MergeRequestLinkedMilestoneSummary>['status'], string> = {
    not_started: t('detail.milestoneStatusNotStarted'),
    in_progress: t('detail.milestoneStatusInProgress'),
    completed: t('detail.milestoneStatusCompleted'),
    expired: t('detail.milestoneStatusExpired'),
  };
  const approverBlockedText = t('detail.testApplyBlockedByApprover');
  const ecamsBlockedText = t('detail.testApplyBlockedByEcams');
  const rinoSecBlockedText = t('detail.testApplyBlockedByRinoSec');
  const descriptionCounterLabel = getMrTextCounterLabel(descriptionDraft, MR_DESCRIPTION_LIMIT);
  const isDescriptionOverLimit = isMrTextOverLimit(descriptionDraft, MR_DESCRIPTION_LIMIT);
  const securitySeverityCounts = securitySummary?.severityCounts ?? EMPTY_SECURITY_SEVERITY_COUNTS;
  const securityOverviewItems = SECURITY_LEVELS.map((level) => ({
    level,
    label: tSecurity(`severity.${level}`),
    count: securitySeverityCounts[level] ?? 0,
  }));
  const findingCount = securityOverviewItems.reduce((sum, item) => sum + item.count, 0);
  const hasFindings = securitySummary?.status && findingCount > 0;
  const isDraftOverLimit = isMrTextOverLimit(draft);
  const itbpiBlockedText = t('detail.testApplyBlockedByItbpi');
  const testApplyRequirements = [
    {
      key: 'ecams',
      title: t('detail.testApplyRequirementEcamsLabel'),
      fulfilled: !testApplyBlockedReasons.includes(ecamsBlockedText),
    },
    {
      key: 'itbpi',
      title: t('detail.testApplyRequirementItbpiLabel'),
      fulfilled: !testApplyBlockedReasons.includes(itbpiBlockedText),
    },
    {
      key: 'approval',
      title: t('detail.testApplyRequirementApproverLabel'),
      fulfilled: !testApplyBlockedReasons.includes(approverBlockedText),
    },
    {
      key: 'rinoSec',
      title: t('detail.testApplyRequirementRinoSecLabel'),
      fulfilled: !testApplyBlockedReasons.includes(rinoSecBlockedText),
    },
  ];
  const testApplySummaryText = canTestApplyNow ? t('detail.testApplyReadyDescription') : t('detail.testApplyBlockedGuide');
  const testApplyStatusLabel = (fulfilled: boolean) =>
    fulfilled ? t('detail.testApplyRequirementMet') : t('detail.testApplyRequirementUnmet');
  const approvalEntryStatusClassName = (state: ApprovalEntryView['state']) => {
    if (state === 'approved') {
      return styles.approvalStatusTagApproved;
    }
    if (state === 'rejected') {
      return styles.approvalStatusTagRejected;
    }
    return styles.approvalStatusTagPending;
  };
  const approvalEntryStatusLabel = (state: ApprovalEntryView['state']) => {
    if (state === 'approved') {
      return t('detail.approvalEntryApproved');
    }
    if (state === 'rejected') {
      return t('detail.approvalEntryRejected');
    }
    return t('detail.approvalEntryPending');
  };

  const renderMilestoneSummaryCard = (milestone: MergeRequestLinkedMilestoneSummary) => (
    <div className={styles.sidebarMilestoneCard}>
      <div className={styles.sidebarMilestoneRow}>
        <span className={styles.sidebarMilestoneLabel}>{t('detail.milestoneLabel')}</span>
        <div className={styles.sidebarMilestoneValueGroup}>
          <Link
            className={styles.sidebarMilestoneName}
            href={buildPmsMilestoneDetailPath(organizationCode, milestone.id) + milestoneQuery}
            title={milestone.name}
          >
            {milestone.name}
          </Link>
          <span className={styles.sidebarMilestoneStatus}>
            {milestoneStatusLabelMap[milestone.status]}
          </span>
        </div>
      </div>
      <div className={styles.sidebarMilestoneRow}>
        <span className={styles.sidebarMilestoneLabel}>{t('detail.milestoneProgressLabel')}</span>
        <div className={styles.sidebarMilestoneProgressWrap}>
          <div className={styles.sidebarMilestoneProgressTrack}>
            <span
              className={styles.sidebarMilestoneProgressBar}
              style={{ width: `${milestone.progressPercent}%` }}
            />
          </div>
          <span className={styles.sidebarMilestonePercent}>{milestone.progressPercent}%</span>
        </div>
      </div>
      <div className={styles.sidebarMilestoneRow}>
        <span className={styles.sidebarMilestoneLabel}>{t('detail.milestoneStartDateLabel')}</span>
        <span className={styles.sidebarMilestoneValue}>{milestone.startDate}</span>
      </div>
      <div className={styles.sidebarMilestoneRow}>
        <span className={styles.sidebarMilestoneLabel}>{t('detail.milestoneEndDateLabel')}</span>
        <div className={styles.sidebarMilestoneEndWrap}>
          <span className={styles.sidebarMilestoneValue}>{milestone.endDate}</span>
          {typeof milestone.overdueDays === 'number' ? (
            <span className={styles.sidebarMilestoneOverdue}>
              {t('detail.milestoneOverdueDays', { days: milestone.overdueDays })}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );

  const renderLinkedTicketSection = () => (
    <>
      {ticketDisplayState.kind === 'linked' ? (
        <div className={styles.sidebarTicketPanel}>
          <div className={styles.sidebarTicketRow}>
            <Text className={styles.sidebarFieldLabel}>{ticketSectionLabel}</Text>
            <div className={styles.sidebarTicketValueGroup}>
              <Link
                className={styles.sidebarLinkValue}
                href={buildPmsTaskDetailPath(organizationCode, selectedTask?.taskId ?? ticketDisplayState.ticketId) + ticketQuery}
              >
                {ticketDisplayState.ticketLabel}
              </Link>
              {ticketDisplayState.ticketStatusLabel ? (
                <Tag className={`${styles.sidebarStatusTag} ${styles.sidebarStatusTagNeutral}`}>
                  {ticketDisplayState.ticketStatusLabel}
                </Tag>
              ) : null}
            </div>
          </div>
          {ticketDisplayState.milestoneSummary
            ? renderMilestoneSummaryCard(ticketDisplayState.milestoneSummary)
            : null}
        </div>
      ) : (
        <div className={styles.sidebarTicketRow}>
          <Text className={styles.sidebarFieldLabel}>{ticketSectionLabel}</Text>
          <Text className={styles.sidebarSummaryValue}>{ticketDisplayState.emptyLabel}</Text>
        </div>
      )}
    </>
  );

  const renderApprovalSection = () => (
    <>
      <div
        className={[
          styles.approvalHead,
          isApprovalCollapsed ? styles.approvalHeadCollapsed : null,
        ].filter(Boolean).join(' ')}
      >
        <Flex align="center" justify="space-between" gap={8}>
          <Flex align="center" className={styles.approvalHeadTitle} style={{ flex: 1, minWidth: 0 }}>
            <ApprovalPanelHeaderIcon approvalPanelState={approvalPanelState} />
            <Text strong style={{ fontSize: 16 }}>{approvalSummaryLabel}</Text>
          </Flex>
          <Flex align="center" className={styles.approvalHeadActions} style={{ flexShrink: 0 }}>
            <Flex align="center" className={styles.approvalHeadButtons}>
              {approvalPanelState !== 'rejected' && onHeaderCancelApproval ? (
                <Button
                  size="medium"
                  className={styles.statusPanelActionButton}
                  onClick={onHeaderCancelApproval}
                  disabled={isApproving}
                >
                  {t('detail.cancelApprove')}
                </Button>
              ) : null}
              {approvalPanelState === 'pending' && onHeaderApprove ? (
                <Button
                  size="medium"
                  type="primary"
                  className={styles.statusPanelActionButton}
                  onClick={onHeaderApprove}
                  disabled={isApproving}
                >
                  {t('detail.approve')}
                </Button>
              ) : null}
            </Flex>
            <Button
              size="medium"
              type="text"
              className={styles.statusPanelIconButton}
              aria-label={isApprovalCollapsed ? t('detail.expandComments') : t('detail.collapseComments')}
              icon={isApprovalCollapsed ? <DownOutlinedSvg className={styles.approvalCollapseIcon} /> : <UpOutlinedSvg className={styles.approvalCollapseIcon} />}
              onClick={() => setIsApprovalCollapsed((prev) => !prev)}
            />
          </Flex>
        </Flex>
      </div>
      {!isApprovalCollapsed ? (
        <div className={styles.approvalBody}>
          {approvalDescription ? (
            <div className={styles.approvalDescItem}>
              <Text className={styles.panelMetaText}>
                {approvalDescription}
              </Text>
            </div>
          ) : null}
          {approvalEntries.length > 0 ? (
            <div className={styles.approvalEntryList}>
              {approvalEntries.map((entry) => (
                <div key={entry.key} className={styles.approvalEntryRow}>
                  <div className={styles.approvalEntryMain}>
                    <div className={styles.approvalEntryIdentity}>
                      <ProfileAvatar name={entry.name} avatarSrc={entry.avatarUrl} size={36} className={styles.approvalEntryAvatar} />
                      <Text className={styles.approvalEntryName}>
                        {entry.name}
                        {entry.isCurrentUser ? ` ${t('detail.approvalCurrentUserSuffix')}` : ''}
                      </Text>
                    </div>
                    <Tag className={[
                      styles.approvalStatusTag,
                      approvalEntryStatusClassName(entry.state),
                    ].join(' ')}>
                      {approvalEntryStatusLabel(entry.state)}
                    </Tag>
                  </div>
                  <Flex align="center" gap={12}>
                    {entry.actionKind === 'notify' && onNotifyApprovalRequest ? (
                      <Button
                        size="small"
                        className={`${styles.statusPanelActionButton} ${styles.approvalEntryActionButton}`}
                        onClick={onNotifyApprovalRequest}
                        disabled={isApproving}
                      >
                        {t('detail.approvalNotify')}
                      </Button>
                    ) : null}
                    {entry.actionKind === 'rejectReason' && onJumpToRejectReason ? (
                      <Button
                        size="small"
                        className={`${styles.statusPanelActionButton} ${styles.approvalEntryActionButton}`}
                        onClick={onJumpToRejectReason}
                        disabled={isApproving}
                      >
                        {t('detail.approvalRejectReason')}
                      </Button>
                    ) : null}
                  </Flex>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );

  const renderPluginOptionsSection = (editable: boolean) => (
    <div className={styles.sidebarRailSection}>
      <div className={styles.sidebarRailSectionTitle}>{t('detail.pluginOptionsLabel')}</div>
      <div className={styles.pluginOptionList}>
        {pluginOptionEntries.length > 0 ? (
          pluginOptionEntries.map(([pluginKey, enabled]) => (
            <div key={pluginKey} className={styles.pluginOptionRow}>
              <div className={styles.pluginOptionCopy}>
                <div className={styles.pluginOptionTitle}>
                  {PLUGIN_LABEL_MAP[pluginKey] ?? pluginKey}
                </div>
                <div className={styles.pluginOptionDescription}>
                  {t(PLUGIN_DESC_I18N_KEY_MAP[pluginKey] ?? 'detail.pluginDescDefault')}
                </div>
              </div>
              <Switch
                className={styles.pluginOptionSwitch}
                checked={enabled}
                disabled={!editable}
                onChange={(nextEnabled) => onPluginSettingChange(pluginKey, nextEnabled)}
              />
              {PLUGIN_WARNING_I18N_KEY_MAP[pluginKey] ? (
                <div className={styles.pluginOptionWarning}>
                  {t(PLUGIN_WARNING_I18N_KEY_MAP[pluginKey])}
                </div>
              ) : null}
            </div>
          ))
        ) : (
          <Text type="secondary">{t('detail.pluginOptionsEmpty')}</Text>
        )}
      </div>
    </div>
  );

  const renderSidebarRail = (content: ReactNode) => (
    <div className={styles.sidebarRail}>{content}</div>
  );

  const renderReadOnlySidebar = () => renderSidebarRail(
    <>
      <div className={styles.sidebarRailSection}>
        <div className={styles.sidebarRailSectionTitle}>{t('detail.generalInformation')}</div>
        <div className={styles.sidebarReviewerBlock}>
          <div className={styles.sidebarRailField}>
            <Text className={styles.sidebarFieldLabel}>{t('detail.approver')}</Text>
            <div className={styles.sidebarReviewerList}>
              {approvalEntries.length > 0 ? (
                <div className={styles.sidebarReviewerChips}>
                  {approvalEntries.map((entry) => (
                    <ShiTagIdLabel
                      key={entry.key}
                      kind='git'
                      mode='mr'
                      value={entry.name}
                      showLabel={false}
                    />
                  ))}
                </div>
              ) : (
                <Text className={styles.sidebarSummaryValue}>{t('detail.reviewerAllMembers')}</Text>
              )}
            </div>
          </div>

          <div className={styles.sidebarRailField}>
            {renderLinkedTicketSection()}
          </div>
        </div>
      </div>

      {renderPluginOptionsSection(false)}
    </>
  );

  const renderEditableSidebar = () => renderSidebarRail(
    <>
      <div className={styles.sidebarRailSection}>
        <div className={styles.sidebarRailField}>
          <Text className={styles.sidebarFieldLabel}>{reviewerSectionLabel}</Text>
          {reviewerHelpText ? <Text className={styles.sidebarHelpText}>{reviewerHelpText}</Text> : null}
          <Select
            mode="multiple"
            allowClear={isEditing}
            placeholder={t('detail.reviewerPlaceholder')}
            options={selectOptions}
            value={reviewerSelection}
            onChange={onReviewerSelectionChange}
            disabled={false}
            open={undefined}
            showSearch
            variant="outlined"
            className={sidebarSelectClassName}
            classNames={{ popup: { root: styles.sidebarSelectPopup } }}
            getPopupContainer={getEditPopupContainer}
            style={{ width: '100%' }}
          />
        </div>

        <div className={styles.sidebarRailField}>
          <Text className={styles.sidebarFieldLabel}>{ticketSectionLabel}</Text>
          {selectedTask ? (
            <Select
              allowClear={isEditing}
              showSearch={{ searchValue: taskSearchText, filterOption: false, onSearch: onTaskSearchChange }}
              labelInValue
              open={taskSelectOpen}
              placeholder={t('detail.ticketPlaceholder')}
              options={visibleTaskSelectOptions}
              value={selectedIssueOption}
              popupRender={(originNode) => (
                <div className={styles.taskSelectPopup}>
                  <div className={styles.taskSelectPopupTitle}>{taskSelectPopupTitle}</div>
                  {originNode}
                </div>
              )}
              notFoundContent={taskSelectNotFoundContent}
              onOpenChange={onTaskSelectOpenChange}
              onClear={onTaskClear}
              onSelect={(selectedValue, option) => {
                onTaskSelect(
                  selectedValue,
                  option as { kind?: 'project' | 'task'; projectId?: number },
                );
              }}
              disabled={false}
              variant="outlined"
              className={sidebarSelectClassName}
              classNames={{ popup: { root: styles.sidebarSelectPopup } }}
              getPopupContainer={getEditPopupContainer}
              style={{ width: '100%' }}
            />
          ) : (
            <Select
              mode="multiple"
              allowClear
              showSearch={{ searchValue: taskSearchText, filterOption: false, onSearch: onTaskSearchChange }}
              open={taskSelectOpen}
              maxTagCount={1}
              placeholder={t('detail.ticketPlaceholder')}
              options={visibleTaskSelectOptions}
              value={taskSelectValues}
              popupRender={(originNode) => (
                <div className={styles.taskSelectPopup}>
                  <div className={styles.taskSelectPopupTitle}>{taskSelectPopupTitle}</div>
                  {originNode}
                </div>
              )}
              notFoundContent={taskSelectNotFoundContent}
              onOpenChange={onTaskSelectOpenChange}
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
              onClear={onTaskClear}
              onDeselect={(value) => {
                onTaskDeselect(String(value));
              }}
              onSelect={(selectedValue, option) => {
                onTaskSelect(
                  selectedValue,
                  option as { kind?: 'project' | 'task'; projectId?: number },
                );
              }}
              disabled={false}
              variant="outlined"
              className={sidebarSelectClassName}
              classNames={{ popup: { root: styles.sidebarSelectPopup } }}
              getPopupContainer={getEditPopupContainer}
              style={{ width: '100%' }}
            />
          )}
          {resolvedLinkedMilestoneSummary ? renderMilestoneSummaryCard(resolvedLinkedMilestoneSummary) : null}
        </div>
      </div>

      {renderPluginOptionsSection(true)}
    </>
  );

  return (
    <div className={styles.contentGrid}>
      <div className={styles.mainColumn}>
        <div className={styles.overviewMainStack}>
        {isEditing ? (
          <>
            <Card
              variant="borderless"
              className={styles.descriptionCard}
              styles={{ body: { padding: '12px 16px' } }}
            >
              <div className={styles.editorShell}>
                <MarkdownEditor
                  actions={{
                    onChange: (nextMarkdown) => onDescriptionChange(nextMarkdown),
                  }}
                  value={descriptionDraft}
                  placeholder={t('detail.descriptionPlaceholder')}
                  maxLength={MR_DESCRIPTION_LIMIT}
                />
                <div className={`${styles.fieldCounter} ${isDescriptionOverLimit ? styles.fieldCounterError : ''}`}>
                  {descriptionCounterLabel}
                </div>
              </div>
            </Card>

            <Card
              variant="borderless"
              className={styles.editOptionCard}
              styles={{ body: { padding: '16px' } }}
            >
              <div className={styles.editOptionSection}>
                <Text className={styles.editOptionTitle}>{mergeOptionsTitle}</Text>
                <Checkbox
                  className={styles.editOptionCheckbox}
                  checked={deleteSourceBranchAfterMerge}
                  onChange={(event) =>
                    onDeleteSourceBranchAfterMergeChange(event.target.checked)
                  }
                >
                  {t('detail.deleteSourceBranchAfterMerge')}
                </Checkbox>
              </div>
            </Card>

            <div className={styles.editActionsBar}>
              <Button
                size="large"
                className={`${styles.editActionButton} ${styles.headerActionButtonNeutral}`}
                onClick={onCancelEdit}
                disabled={isEditSaving}
              >
                {cancelEditLabel}
              </Button>
              <Button
                type="primary"
                size="large"
                className={styles.editActionButton}
                onClick={onSaveEdit}
                loading={isEditSaving}
                disabled={isEditSaveDisabled}
              >
                {saveEditLabel}
              </Button>
            </div>
          </>
        ) : descriptionDraft ? (
          <div className={styles.markdown}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, [rehypeSanitize, gitlabHtmlSanitizeSchema]]}
            >
              {descriptionDraft}
            </ReactMarkdown>
          </div>
        ) : null}

        <div className={styles.panelSequence}>
        {!isEditModeOnly && latestPipeline && (
          <div className={styles.panelSequenceItem}>
            <Card
              variant="borderless"
              className={`${styles.cardDense} ${styles.overviewCardBorder} ${styles.pipelineSummaryPanel}`}
              styles={{ body: { padding: '16px 24px 16px 16px' } }}
            >
              <Flex gap={12}>
                <PipelineStatusIcon status={latestPipeline.status} />
                <Flex vertical gap={8} style={{ flex: 1, minWidth: 0 }}>
                  <Flex align="center" gap={4} wrap>
                    <Text strong style={{ fontSize: 16 }}>
                      {t('detail.pipelineTitle')}
                    </Text>
                    <button
                      type="button"
                      className={styles.pipelineNumberLink}
                      onClick={() => onSelectPipeline?.(latestPipeline.iid, latestPipeline.refName)}
                    >
                      {t('detail.pipelineNumber', { iid: latestPipeline.iid })}
                    </button>
                    <Text strong style={{ fontSize: 16 }}>
                      {t(`detail.pipelineStatus${latestPipeline.status.charAt(0).toUpperCase()}${latestPipeline.status.slice(1)}` as Parameters<TranslateFn>[0])}
                    </Text>
                  </Flex>
                  <Flex align="center" gap={8} wrap>
                    {sourceBranch && targetBranch && (
                      <ShiTagBranchPair sourceBranch={sourceBranch} targetBranch={targetBranch} />
                    )}
                    <Text>{t(`detail.pipelineSummary.${latestPipeline.status}`)}</Text>
                    {latestPipeline.startedAt && <Text>{formatRelativeOrDate(latestPipeline.startedAt, tCommon)}</Text>}
                  </Flex>
                </Flex>
              </Flex>
            </Card>
          </div>
        )}

        {!isEditModeOnly && shouldShowSecurityPanel && (
          <div className={styles.panelSequenceItem}>
            <Card
              variant="borderless"
              className={`${styles.statusPanel} ${styles.securityPanel}`}
              styles={{ body: { padding: 0 } }}
            >
            <div className={styles.securityPanelHead}>
              <Flex justify="space-between" align="center" gap={12} wrap>
                <Flex gap={12} align="center" style={{ minWidth: 0 }}>
                  <SecurityPanelIcon />
                  <Flex gap={12} align="center" wrap>
                    <Text strong style={{ fontSize: 16 }}>
                      {hasFindings
                        ? t('detail.securityDetected', { count: findingCount })
                        : securitySummary?.status ? t('detail.securityCompleted') : t('detail.securityPending')}
                    </Text>
                    {hasFindings && (
                      <Tag className={styles.securityReviewTag}>
                        {t('detail.securityReviewSubmitted')}
                      </Tag>
                    )}
                  </Flex>
                </Flex>
                <Button
                  type="primary"
                  className={styles.securityPanelAction}
                  onClick={onViewSecurityResult}
                >
                  {t('detail.securityViewResult')}
                </Button>
              </Flex>
            </div>
            <div className={styles.securityPanelBody}>
              <div className={styles.securityOverviewList}>
                {securityOverviewItems.map((item) => (
                  <div
                    key={item.level}
                    className={styles.securitySeverityBadge}
                  >
                    <ShiIcon_SecuritySeverityMarker level={item.level} size={12} />
                    <span className={styles.securitySeverityLabel}>{item.label}</span>
                    <span className={styles.securitySeverityCount}>{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
            </Card>
          </div>
        )}

        {!isEditModeOnly && !shouldRenderTestApplyPanel && (
          <div className={styles.panelSequenceItem}>
            <Card
              variant="borderless"
              className={styles.statusPanel}
              styles={{ body: { padding: 0 } }}
            >
              {renderApprovalSection()}
            </Card>
          </div>
        )}

        {!isEditModeOnly && showMergeStatusPanel && (
          <div className={styles.panelSequenceItem}>
            <Card
              variant="borderless"
              className={shouldRenderTestApplyPanel ? `${styles.statusPanel} ${styles.testApplyPanel}` : styles.statusPanel}
              styles={{ body: { padding: 0 } }}
            >
            {shouldRenderTestApplyPanel ? (
              <>
                <div className={styles.testApplySummary}>
                  <Flex align="flex-start" justify="space-between" gap={16}>
                    <Flex vertical gap={2} style={{ flex: 1, minWidth: 0 }}>
                      <div className={styles.testApplySummaryLead}>
                        <div className={styles.testApplySummaryIcon}>
                          {canTestApplyNow ? (
                            <CheckCircleFilled className={styles.approvalHeadIcon} style={{ color: token.colorSuccess }} />
                          ) : (
                            <MergeBlockedStatusIcon />
                          )}
                        </div>
                        <div className={styles.testApplySummaryContent}>
                          <Text strong className={styles.testApplySummaryTitle}>
                            {canTestApplyNow ? t('detail.testApplyReadyTitle') : t('detail.testApplyBlockedTitle')}
                          </Text>
                          <Text className={styles.testApplySummaryText}>
                            {testApplySummaryText}
                          </Text>
                        </div>
                      </div>
                    </Flex>
                    <Button
                      className={`${styles.testApplyLinkButton} ${styles.statusPanelActionButton}`}
                    >
                      {t('detail.testApplyManagementLink')}
                    </Button>
                  </Flex>
                </div>
                <div className={styles.testApplyRequirementList}>
                  {testApplyRequirements.map((entry) => (
                    <div key={entry.key} className={styles.testApplyRequirementRow}>
                      <Text className={styles.testApplyRequirementTitle}>{entry.title}</Text>
                      <Tag
                        className={`${styles.testApplyRequirementTag} ${
                          entry.fulfilled
                            ? styles.testApplyRequirementTagReady
                            : styles.testApplyRequirementTagBlocked
                        }`}
                        variant="filled"
                      >
                        {testApplyStatusLabel(entry.fulfilled)}
                      </Tag>
                    </div>
                  ))}
                </div>
                <div className={styles.testApplyFooter}>
                  <div className={styles.testApplyFooterInner}>
                    <Button
                      type="primary"
                      size="large"
                      disabled={!canTestApplyNow}
                      loading={canTestApplyNow ? isMerging : false}
                      onClick={canTestApplyNow ? onMerge : undefined}
                      className={styles.testApplyActionButton}
                    >
                      {t('detail.testApply')}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div
                  className={styles.mergeHead}
                  style={{
                    borderBottom: (mergePanelState === 'merged' && !mergeDetailText)
                      ? 'none'
                      : undefined,
                  }}
                >
                  <Flex vertical gap={2}>
                    <Flex align="center" justify="space-between" gap={12}>
                      <Flex align="center" gap={8}>
                        {mergePanelState === 'blocked' ? (
                          <MergeBlockedStatusIcon />
                        ) : mergePanelState === 'merged' ? (
                          <MergeMergedStatusIcon />
                        ) : mergePanelState === 'rebase' ? (
                          <MergeCompleteStatusIcon />
                        ) : (
                          <PipelineStatusIcon status="success" />
                        )}
                        <Text strong style={{ fontSize: 16 }}>{mergeStatusTitle}</Text>
                      </Flex>
                      {mergePanelState === 'blocked' && isMergeBlockedByConflict && onOpenConflictGuide ? (
                        <Button
                          size="medium"
                          className={styles.statusPanelActionButton}
                          onClick={onOpenConflictGuide}
                        >
                          {t('detail.conflictGuideOpen')}
                        </Button>
                      ) : null}
                    </Flex>
                      {mergePanelState === 'merged' && mergedByUserName ? (
                        <Flex align="center" gap={6} style={{ marginLeft: 32 }}>
                          <Avatar size={24} style={{ fontSize: 12 }}>{mergedByUserName[0]}</Avatar>
                          <Text strong style={{ fontSize: 14 }}>{mergedByUserName}</Text>
                          {mergedAt && <Text className={styles.panelMetaText}>{mergedAt}</Text>}
                        </Flex>
                      ) : mergeStatusHint ? (
                        <Text className={styles.mergeStatusHintText}>
                          {mergeStatusHint}
                        </Text>
                      ) : null}
                  </Flex>
                </div>

                {mergePanelState === 'merged' ? (
                  mergeDetailText ? (
                    <div className={`${styles.mergeBody} ${styles.mergedBody}`}>
                      <div className={styles.mergeBodyInner}>
                        <Flex vertical gap={4}>
                          <Text strong style={{ fontSize: 14 }}>{t('detail.mergeDetailTitle')}</Text>
                          <Text className={styles.panelMetaTextBlock}>
                            {mergeDetailText}
                          </Text>
                        </Flex>
                      </div>
                    </div>
                  ) : null
                ) : mergePanelState === 'rebase' ? (
                  <div className={styles.mergeBody}>
                    <div className={styles.mergeBodyInner}>
                      <Button
                        type="primary"
                        size="large"
                        disabled={rebaseActionDisabled}
                        loading={isRebasing}
                        onClick={onRebase}
                        style={{ width: 100 }}
                        className={styles.mergePrimaryActionButton}
                      >
                        {t('detail.rebase')}
                      </Button>
                    </div>
                  </div>
                ) : mergePanelState === 'blocked' && isMergeBlockedByConflict ? (
                  <div className={styles.mergeBody}>
                    <div className={styles.mergeBodyInner}>
                      <Button
                        type="primary"
                        size="large"
                        disabled
                        data-cursor-tip="mr-merge"
                        className={styles.mergePrimaryActionButton}
                      >
                        {t('detail.merge')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className={styles.mergeBody}>
                    <div className={styles.mergeBodyInner}>
                      {canCurrentUserMerge && (
                        <Button
                          type="primary"
                          size="large"
                          disabled={!canMergeNow}
                          loading={isMerging}
                          data-cursor-tip="mr-merge"
                          onClick={onMerge}
                          className={styles.mergePrimaryActionButton}
                        >
                          {t('detail.merge')}
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
            </Card>
          </div>
        )}
        </div>
        </div>

        {!isEditModeOnly && (
          <section
            id={activitySectionId}
            className={styles.activitySection}
            style={{ scrollMarginTop: 16 }}
          >
            <div className={styles.activitySectionHeader}>
              <h2 className={styles.activitySectionTitle}>{t('detail.activityTitle')}</h2>
              <Dropdown
                trigger={['click']}
                placement="bottomRight"
                getPopupContainer={getEditPopupContainer}
                popupRender={() => (
                  <div className={styles.activityFilterMenu}>
                    <div className={styles.activityFilterMenuHeader}>
                      <button
                        type="button"
                        className={styles.activityFilterMenuAction}
                        onClick={onToggleAllActivityFilters}
                      >
                        {activityBulkActionLabel}
                      </button>
                    </div>
                    {activityFilterOptions.map((option) => {
                      const selected = activityFilterValueSet.has(option.value);
                      return (
                        <button
                          key={option.value}
                          type="button"
                          className={`${styles.activityFilterOption} ${selected ? styles.activityFilterOptionSelected : ''}`}
                          onClick={() => onToggleActivityFilter(option.value)}
                        >
                          <span>{option.label}</span>
                          {selected ? (
                            <CheckOutlined className={styles.activityFilterOptionIcon} />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              >
                <Button
                  className={styles.activityFilterTrigger}
                  icon={<DownOutlinedSvg className={styles.activityFilterTriggerIcon} />}
                  iconPlacement="end"
                >
                  <span className={styles.activityFilterTriggerLabel}>{activitySummaryLabel}</span>
                </Button>
              </Dropdown>
            </div>
            <div className={styles.activitySectionBody}>
              <ReviewThreadList
                threads={threads}
                inlineDiffContextByThreadId={inlineDiffContextByThreadId}
                showComposer
                variant="flat"
                mode="activity"
                activeThreadId={activeThreadId}
                draft={draft}
                onDraftChange={onDraftChange}
                onSubmit={onSubmit}
                onApproveWithComment={onApproveWithComment}
                onCancelApproval={onCancelApproval}
                approvedByCurrentUser={approvedByCurrentUser}
                onRejectWithComment={onRejectWithComment}
                composerErrorActive={approvalComposerPromptActive}
                composerErrorMessage={approvalComposerPromptMessage}
                disableApprovalCommentActions={isDraftOverLimit}
                rejectWithCommentDisabled={rejectWithCommentDisabled}
                onCancel={onCancel}
                canSubmit={canSubmit}
                canSubmitApprovalAction={canSubmitApprovalAction}
                onReply={onReply}
                onEdit={onEditReview}
                currentUserCandidateIds={currentUserCandidateIds}
                collapseLabel={collapseLabel}
                expandLabel={expandLabel}
                commentInputPlaceholder={commentInputPlaceholder}
                submitLabel={submitLabel}
                activityRenderPreset="mrDetailFigma"
                emptyMessage={t('detail.noReviewComments')}
                focusComposerSignal={reviewComposerFocusSignal}
                draftMaxLength={MR_TEXT_LIMIT}
                onActivityObjectClick={onActivityObjectClick}
              />
            </div>
          </section>
        )}
      </div>

      <div className={styles.sidebarColumn}>
        {isEditing ? renderEditableSidebar() : renderReadOnlySidebar()}
      </div>
    </div>
  );
}
