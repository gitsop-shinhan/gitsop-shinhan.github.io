'use client';

import type { ReactNode } from 'react';
import {
  Avatar,
  Button,
  Empty,
  Input,
  Progress,
  Select,
  Typography,
} from 'antd';
import { DownOutlined } from '@/components/common/icons';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import ProfileAvatar from '@/components/common/profile-avatar';
import ReviewThreadList from '@/components/common/reviews/review-thread-list';
import CommonStatusTag, { type StatusTagTone } from '@/components/common/shi-tag/status';
import ShiTagBasicStatus, { type ShiTagBasicStatusTone } from '@/components/common/shi-tag/basic-status';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import MarkdownViewer from '@/components/common/markdown-viewer';
import type { ActivityRenderPreset } from '@/lib/activity/activity-case-rules';
import type {
  ProjectMilestoneBrowserTicketDetailActivityItem,
  ProjectMilestoneBrowserTicketDetailPanelData,
} from '@/components/projects/project-milestone-browser-screen/types';
import styles from '@/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css';

const { Title, Text } = Typography;

const getStatusTone = (statusLabel: string): StatusTagTone => {
  const normalized = statusLabel.trim().toLowerCase();
  if (normalized.includes('완료') || normalized.includes('completed')) {
    return 'success';
  }
  if (normalized.includes('진행 중') || normalized.includes('in progress')) {
    return 'info';
  }
  return 'neutral';
};

const getPriorityTone = (
  priority: ProjectMilestoneBrowserTicketDetailPanelData['priorityTone'],
): ShiTagBasicStatusTone => {
  switch (priority) {
    case 'high':
      return 'red';
    case 'medium':
      return 'yellow';
    case 'low':
    default:
      return 'blue';
  }
};

function TicketDetailActivityItem({
  item,
}: {
  item: ProjectMilestoneBrowserTicketDetailActivityItem;
}) {
  return (
    <div className={styles.ticketDetailActivityItem}>
      <div className={styles.ticketDetailActivityRail}>
        {item.type === 'comment' ? (
          <Avatar size={24} className={styles.ticketDetailActivityAvatar}>
            김
          </Avatar>
        ) : (
          <span className={styles.ticketDetailActivityDot} />
        )}
      </div>

      <div className={styles.ticketDetailActivityBody}>
        <div className={styles.ticketDetailActivityTitleRow}>
          <p className={styles.ticketDetailActivityTitle}>{item.title}</p>
          <span className={styles.ticketDetailActivityTime}>{item.timestampLabel}</span>
        </div>

        {item.markdown ? (
          <div className={styles.ticketDetailCommentCard}>
            <MarkdownViewer
              content={item.markdown}
              className={styles.ticketDetailCommentMarkdown}
            />

            {item.commandLabels?.length ? (
              <div className={styles.ticketDetailCommandRow}>
                {item.commandLabels.map((label) => (
                  <span key={label} className={styles.ticketDetailCommandChip}>
                    {label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

type TicketDetailContentProps = {
  panel: ProjectMilestoneBrowserTicketDetailPanelData;
  headerLeading?: ReactNode;
  headerActions?: ReactNode;
  onOpenMilestone?: (milestoneId: string) => void;
  onOpenMergeRequest?: (mergeRequestId: string) => void;
  activityComposer?: {
    showComposer: boolean;
    draft: string;
    activeThreadId: number | null;
    canSubmit: boolean;
    focusComposerSignal?: number;
    onDraftChange: (value: string) => void;
    onSubmit: () => Promise<void> | void;
    onReply: (threadId: number) => void;
    onCancel: () => void;
    submitLabel?: string;
    commentInputPlaceholder?: string;
    activityRenderPreset?: ActivityRenderPreset;
  };
};

export default function TicketDetailContent({
  panel,
  headerLeading,
  headerActions,
  onOpenMilestone,
  onOpenMergeRequest,
  activityComposer,
}: TicketDetailContentProps) {
  const showSharedComposer = Boolean(activityComposer?.showComposer);
  const activityThreads = panel.activityThreads ?? [];
  const activityRenderPreset = activityComposer?.activityRenderPreset
    ?? (showSharedComposer ? 'mrDetailFigma' : 'ticketDetail');

  return (
    <div className={styles.ticketDetailContent}>
      <header className={styles.ticketDetailHeader}>
        <div
          className={`${styles.ticketDetailHeaderMain} ${headerLeading ? '' : styles.ticketDetailHeaderMainNoLeading}`}
        >
          {headerLeading ? (
            <div className={styles.ticketDetailHeaderLeading}>
              {headerLeading}
            </div>
          ) : null}

          <div className={styles.ticketDetailHeaderTitleWrap}>
            <Title level={3} className={styles.ticketDetailTitle}>{panel.title}</Title>
          </div>

          <p className={styles.ticketDetailMetaLine}>
            {panel.metaItems.join(' ∙ ')}
          </p>
        </div>

        {headerActions ? (
          <div className={styles.ticketDetailHeaderActions}>
            {headerActions}
          </div>
        ) : null}
      </header>

      <div className={styles.ticketDetailLayout}>
        <div className={styles.ticketDetailMain}>
          <div className={styles.ticketDetailMetaGrid}>
            <div className={styles.ticketDetailField}>
              <span className={styles.ticketDetailLabel}>{panel.projectFieldLabel}</span>
              <span className={styles.ticketDetailValue}>{panel.projectName}</span>
            </div>
            <div className={styles.ticketDetailField}>
              <span className={styles.ticketDetailLabel}>{panel.ticketTypeFieldLabel}</span>
              <span className={styles.ticketDetailValue}>{panel.ticketTypeLabel}</span>
            </div>
          </div>

          <div className={styles.ticketDetailDescriptionBlock}>
            <MarkdownViewer
              content={panel.description}
              className={styles.ticketDetailDescription}
            />
          </div>

          <section className={styles.ticketDetailActivitySection}>
            <div className={styles.ticketDetailSectionHeader}>
              <h3 className={styles.ticketDetailSectionTitle}>{panel.activityTitle}</h3>
              <Select
                value='all'
                disabled
                className={styles.ticketDetailActivityFilter}
                suffixIcon={<DownOutlined className={styles.ticketDetailSelectIcon} />}
                options={[{ value: 'all', label: panel.activityFilterLabel }]}
              />
            </div>

            {activityThreads.length > 0 || showSharedComposer ? (
              <div className={styles.ticketDetailActivityThreadList}>
                <ReviewThreadList
                  threads={activityThreads}
                  mode='activity'
                  variant='flat'
                  emptyMessage={panel.activityEmptyLabel}
                  showComposer={showSharedComposer}
                  draft={activityComposer?.draft ?? ''}
                  activeThreadId={activityComposer?.activeThreadId ?? null}
                  onDraftChange={activityComposer?.onDraftChange}
                  onSubmit={activityComposer?.onSubmit}
                  onReply={activityComposer?.onReply}
                  onCancel={activityComposer?.onCancel}
                  canSubmit={activityComposer?.canSubmit ?? false}
                  focusComposerSignal={activityComposer?.focusComposerSignal}
                  commentInputPlaceholder={activityComposer?.commentInputPlaceholder ?? panel.commentPlaceholder}
                  submitLabel={activityComposer?.submitLabel ?? panel.commentButtonLabel}
                  inlineDiffContextByThreadId={panel.activityInlineDiffContextByThreadId}
                  activityRenderPreset={activityRenderPreset}
                  activitySingleCommentLayout='detailed'
                />
              </div>
            ) : panel.activityItems.length > 0 ? (
              <div className={styles.ticketDetailActivityList}>
                {panel.activityItems.map((item) => (
                  <TicketDetailActivityItem key={item.key} item={item} />
                ))}
              </div>
            ) : (
              <div className={styles.ticketDetailActivityEmpty}>
                <p className={styles.ticketDetailEmptyText}>{panel.activityEmptyLabel}</p>
              </div>
            )}

            {!showSharedComposer ? (
              <div className={styles.ticketDetailComposer}>
                <Input
                  disabled
                  placeholder={panel.commentPlaceholder}
                />
                <Button disabled>{panel.commentButtonLabel}</Button>
              </div>
            ) : null}
          </section>
        </div>

        <aside className={styles.ticketDetailSidebar}>
          <div className={styles.ticketDetailSidebarSection}>
            <span className={styles.ticketDetailLabel}>{panel.assigneeFieldLabel}</span>
            {panel.assignees.length > 0 ? (
              <div className={styles.ticketDetailAssigneeGrid}>
                {panel.assignees.map((assignee) => (
                  <div key={assignee.key} className={styles.ticketDetailAssigneeItem}>
                    <ProfileAvatar
                      name={assignee.name}
                      avatarSrc={assignee.avatarSrc}
                      size={24}
                      className={styles.ticketDetailAssigneeAvatar}
                    />
                    <span className={styles.ticketDetailAssigneeName} title={assignee.name}>
                      {assignee.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <span className={styles.ticketDetailValue}>-</span>
            )}
          </div>

          <div className={styles.ticketDetailSidebarSection}>
            <span className={styles.ticketDetailLabel}>{panel.priorityFieldLabel}</span>
            <ShiTagBasicStatus
              tone={getPriorityTone(panel.priorityTone)}
              value={panel.priorityLabel}
            />
          </div>

          <div className={styles.ticketDetailSidebarSection}>
            <span className={styles.ticketDetailLabel}>{panel.linkedMrFieldLabel}</span>
            {panel.linkedMergeRequestId ? (
              <ShiTagLabel
                type='mr'
                value={panel.linkedMergeRequestId}
                onClick={onOpenMergeRequest
                  ? () => {
                      onOpenMergeRequest(panel.linkedMergeRequestId!);
                    }
                  : undefined}
                className={styles.ticketDetailLinkedMrTag}
              />
            ) : (
              <span className={styles.ticketDetailEmptyText}>{panel.linkedMrEmptyLabel}</span>
            )}
          </div>

          <div className={styles.ticketDetailSidebarSection}>
            <span className={styles.ticketDetailLabel}>{panel.linkedMilestoneFieldLabel}</span>
            {panel.linkedMilestone ? (
              <div className={styles.ticketDetailMilestoneCard}>
                <div className={styles.ticketDetailMilestoneRow}>
                  <span className={styles.ticketDetailMilestoneLabel}>{panel.milestoneFieldLabel}</span>
                  <div className={styles.ticketDetailMilestoneHeader}>
                    {onOpenMilestone ? (
                      <button
                        type='button'
                        className={styles.ticketDetailMilestoneLink}
                        onClick={() => {
                          onOpenMilestone(panel.linkedMilestone!.milestoneId);
                        }}
                      >
                        {panel.linkedMilestone.name}
                      </button>
                    ) : (
                      <span className={styles.ticketDetailValue}>{panel.linkedMilestone.name}</span>
                    )}
                    <CommonStatusTag
                      tone={getStatusTone(panel.linkedMilestone.statusLabel)}
                      label={panel.linkedMilestone.statusLabel}
                    />
                  </div>
                </div>

                <div className={styles.ticketDetailMilestoneRow}>
                  <span className={styles.ticketDetailMilestoneLabel}>{panel.progressFieldLabel}</span>
                  <div className={styles.ticketDetailMilestoneProgressWrap}>
                    <Progress
                      percent={panel.linkedMilestone.progressPercent}
                      showInfo={false}
                      size={{ height: 6 }}
                      strokeLinecap='round'
                      strokeColor='var(--milestone-timeline-bar-fill)'
                      railColor='var(--milestone-panel-subtle-bg)'
                      className={styles.ticketDetailMilestoneProgressTrack}
                    />
                    <span className={styles.ticketDetailMilestoneProgressValue}>
                      {panel.linkedMilestone.progressPercent}%
                    </span>
                  </div>
                </div>

                <div className={styles.ticketDetailMilestoneRow}>
                  <span className={styles.ticketDetailMilestoneLabel}>{panel.startDateFieldLabel}</span>
                  <span className={styles.ticketDetailMilestoneValue}>{panel.linkedMilestone.startDate}</span>
                </div>

                <div className={styles.ticketDetailMilestoneRow}>
                  <span className={styles.ticketDetailMilestoneLabel}>{panel.endDateFieldLabel}</span>
                  <div className={styles.ticketDetailMilestoneEndWrap}>
                    <span className={styles.ticketDetailMilestoneValue}>{panel.linkedMilestone.endDate}</span>
                    {panel.linkedMilestone.overdueText ? (
                      <Text type='warning' className={styles.ticketDetailMilestoneOverdue}>
                        {panel.linkedMilestone.overdueText}
                      </Text>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <div className={styles.ticketDetailLinkedMilestoneEmpty}>
                <Empty description={panel.linkedMilestoneEmptyLabel} image={(<RepositoryEmptyStateImage />)} />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
