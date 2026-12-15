'use client';

import { Fragment, type ReactNode, useMemo } from 'react';
import {
  Dropdown,
  Progress,
  Result,
  Table,
  Typography,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  createTableMultiFilterDropdown,
  renderTableFilterIcon,
} from '@/components/common/table-filter-dropdown';
import CommonStatusTag, { type StatusTagTone } from '@/components/common/shi-tag/status';
import ShiTagBasicStatus, { type ShiTagBasicStatusTone } from '@/components/common/shi-tag/basic-status';
import ProfileAvatar from '@/components/common/profile-avatar';
import { useTranslations } from 'next-intl';
import type {
  ProjectMilestoneDetailScreenData,
  ProjectMilestoneDetailTicketRow,
} from './types';

const { Title, Text } = Typography;

export type ProjectMilestoneDetailContentClassNames = {
  header: string;
  headerMain: string;
  titleGroup: string;
  title: string;
  metaRow: string;
  metaDivider: string;
  headerActions: string;
  summaryCard: string;
  progressSection: string;
  progressHeader: string;
  progressLabel: string;
  progressBar: string;
  progressBarFill: string;
  progressValue: string;
  infoGrid: string;
  infoItem: string;
  infoLabel: string;
  infoValue: string;
  description: string;
  tableCard: string;
  ticketNameCell: string;
  ticketNameButton: string;
  ticketName: string;
  ticketCode: string;
  ticketTagTrigger: string;
  assigneeCell: string;
  assigneeAvatar: string;
  assigneeName: string;
};

type MilestoneDetailContentProps = {
  data: ProjectMilestoneDetailScreenData;
  classNames: ProjectMilestoneDetailContentClassNames;
  progressRailColor: string;
  progressStrokeColor: string;
  titleLevel?: 1 | 2 | 3 | 4 | 5;
  headerLeading?: ReactNode;
  headerActions?: ReactNode;
  tableScroll?: {
    x?: number;
  };
  emptyTicketRenderer?: ReactNode;
  onOpenTicket?: (ticketId: string) => void;
  ticketQuickEdit?: {
    progressStatusOptions: Array<{
      value: string;
      label: string;
    }>;
    pendingTicketId?: string;
    pendingField?: 'priority' | 'progressStatus';
    onChangePriority: (ticketId: string, nextPriority: ProjectMilestoneDetailTicketRow['priority']) => void;
    onChangeProgressStatus: (ticketId: string, nextProgressStatus: string) => void;
  };
};

const getStatusTone = (status: string): StatusTagTone => {
  switch (status) {
    case 'completed':
      return 'success';
    case 'in_progress':
      return 'info';
    case 'not_started':
    default:
      return 'neutral';
  }
};

const getPriorityTone = (priority: ProjectMilestoneDetailTicketRow['priority']): ShiTagBasicStatusTone => {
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

export default function MilestoneDetailContent({
  data,
  classNames,
  progressRailColor,
  progressStrokeColor,
  titleLevel = 2,
  headerLeading,
  headerActions,
  tableScroll,
  emptyTicketRenderer,
  onOpenTicket,
  ticketQuickEdit,
}: MilestoneDetailContentProps) {
  const t = useTranslations('repository.projectPage.milestoneDetail');
  const tMr = useTranslations('mr');

  const statusLabelMap = useMemo<Record<ProjectMilestoneDetailScreenData['status'], string>>(() => ({
    in_progress: t('status.inProgress'),
    not_started: t('status.notStarted'),
    completed: t('status.completed'),
  }), [t]);

  const typeLabelMap = useMemo<Record<ProjectMilestoneDetailTicketRow['type'], string>>(() => ({
    TASK: t('ticketType.task'),
    BUG: t('ticketType.bug'),
    EPIC: t('ticketType.epic'),
  }), [t]);

  const priorityLabelMap = useMemo<Record<ProjectMilestoneDetailTicketRow['priority'], string>>(() => ({
    low: t('priority.low'),
    medium: t('priority.medium'),
    high: t('priority.high'),
  }), [t]);

  const progressLabelMap = useMemo<Record<ProjectMilestoneDetailTicketRow['progressStatus'], string>>(() => ({
    in_progress: t('status.inProgress'),
    not_started: t('status.notStarted'),
    completed: t('status.completed'),
  }), [t]);

  const resetLabel = tMr('table.filterReset');
  const doneLabel = tMr('table.filterDone');
  const priorityQuickEditOptions = useMemo<Array<{
    value: ProjectMilestoneDetailTicketRow['priority'];
    label: string;
  }>>(() => [
    { value: 'high', label: priorityLabelMap.high },
    { value: 'medium', label: priorityLabelMap.medium },
    { value: 'low', label: priorityLabelMap.low },
  ], [priorityLabelMap]);

  const columns = useMemo<TableColumnsType<ProjectMilestoneDetailTicketRow>>(() => {
    return [
      {
        title: t('columns.ticket'),
        dataIndex: 'title',
        key: 'title',
        width: 420,
        render: (_value, row) => (
          <div className={classNames.ticketNameCell}>
            {onOpenTicket ? (
              <button
                type='button'
                className={classNames.ticketNameButton}
                onClick={() => {
                  onOpenTicket(row.ticketId);
                }}
              >
                <span className={classNames.ticketName}>{row.title}</span>
                <span className={classNames.ticketCode}>{row.code}</span>
              </button>
            ) : (
              <>
                <span className={classNames.ticketName}>{row.title}</span>
                <span className={classNames.ticketCode}>{row.code}</span>
              </>
            )}
          </div>
        ),
      },
      {
        title: t('columns.type'),
        dataIndex: 'type',
        key: 'type',
        width: 120,
        filterDropdown: createTableMultiFilterDropdown({
          options: [
            { value: 'TASK', label: typeLabelMap.TASK },
            { value: 'BUG', label: typeLabelMap.BUG },
            { value: 'EPIC', label: typeLabelMap.EPIC },
          ],
          resetLabel,
          doneLabel,
        }),
        filterIcon: renderTableFilterIcon,
        filterMultiple: true,
        onFilter: (value, record) => record.type === value,
        render: (value: ProjectMilestoneDetailTicketRow['type']) => (
          <span>{typeLabelMap[value]}</span>
        ),
      },
      {
        title: t('columns.priority'),
        dataIndex: 'priority',
        key: 'priority',
        width: 120,
        render: (value: ProjectMilestoneDetailTicketRow['priority'], row) => {
          if (ticketQuickEdit) {
            const isPending = Boolean(ticketQuickEdit.pendingTicketId);
            return (
              <Dropdown
                trigger={['click']}
                disabled={isPending}
                menu={{
                  selectable: true,
                  selectedKeys: [value],
                  items: priorityQuickEditOptions.map((option) => ({
                    key: option.value,
                    label: (
                      <ShiTagBasicStatus
                        tone={getPriorityTone(option.value)}
                        value={option.label}
                      />
                    ),
                  })),
                  onClick: ({ key, domEvent }) => {
                    domEvent.stopPropagation();
                    ticketQuickEdit.onChangePriority(
                      row.ticketId,
                      String(key) as ProjectMilestoneDetailTicketRow['priority'],
                    );
                  },
                }}
              >
                <button
                  type='button'
                  className={classNames.ticketTagTrigger}
                  disabled={isPending}
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                  onKeyDown={(event) => {
                    event.stopPropagation();
                  }}
                >
                  <ShiTagBasicStatus
                    tone={getPriorityTone(value)}
                    value={priorityLabelMap[value]}
                  />
                </button>
              </Dropdown>
            );
          }

          return (
            <ShiTagBasicStatus
              tone={getPriorityTone(value)}
              value={priorityLabelMap[value]}
            />
          );
        },
      },
      {
        title: t('columns.progressStatus'),
        dataIndex: 'progressStatus',
        key: 'progressStatus',
        width: 200,
        render: (_value: ProjectMilestoneDetailTicketRow['progressStatus'], row) => {
          if (ticketQuickEdit) {
            const selectedProgressStatusValue = typeof row.statusColumnId === 'number'
              ? String(row.statusColumnId)
              : undefined;
            const hasProgressOptions = ticketQuickEdit.progressStatusOptions.length > 0;
            const isPending = Boolean(ticketQuickEdit.pendingTicketId);

            return (
              <Dropdown
                trigger={['click']}
                disabled={isPending || !hasProgressOptions || !selectedProgressStatusValue}
                menu={{
                  selectable: true,
                  selectedKeys: selectedProgressStatusValue ? [selectedProgressStatusValue] : [],
                  items: ticketQuickEdit.progressStatusOptions.map((option) => ({
                    key: option.value,
                    label: (
                      <ShiTagBasicStatus
                        tone='darkneutral'
                        value={option.label}
                      />
                    ),
                  })),
                  onClick: ({ key, domEvent }) => {
                    domEvent.stopPropagation();
                    ticketQuickEdit.onChangeProgressStatus(row.ticketId, String(key));
                  },
                }}
              >
                <button
                  type='button'
                  className={classNames.ticketTagTrigger}
                  disabled={isPending || !hasProgressOptions || !selectedProgressStatusValue}
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                  onKeyDown={(event) => {
                    event.stopPropagation();
                  }}
                >
                  <ShiTagBasicStatus
                    tone='darkneutral'
                    value={row.progressBoardName?.trim() || progressLabelMap[row.progressStatus]}
                  />
                </button>
              </Dropdown>
            );
          }

          return (
            <ShiTagBasicStatus
              tone='darkneutral'
              value={row.progressBoardName?.trim() || progressLabelMap[row.progressStatus]}
            />
          );
        },
      },
      {
        title: t('columns.assignee'),
        dataIndex: 'assigneeLabel',
        key: 'assigneeLabel',
        width: 180,
        render: (_value, row) => (
          <div className={classNames.assigneeCell}>
            <ProfileAvatar
              name={row.assigneeLabel}
              avatarSrc={row.assigneeAvatarSrc}
              size={28}
              className={classNames.assigneeAvatar}
            />
            <span className={classNames.assigneeName}>{row.assigneeLabel}</span>
          </div>
        ),
      },
    ];
  }, [
    classNames,
    doneLabel,
    onOpenTicket,
    priorityLabelMap,
    priorityQuickEditOptions,
    progressLabelMap,
    resetLabel,
    t,
    ticketQuickEdit,
    typeLabelMap,
  ]);

  return (
    <>
      <header className={classNames.header}>
        <div className={classNames.headerMain}>
          {headerLeading}

          <div className={classNames.titleGroup}>
            <Title level={titleLevel} className={classNames.title}>{data.title}</Title>
            <div className={classNames.metaRow}>
              <CommonStatusTag
                tone={getStatusTone(data.status)}
                label={statusLabelMap[data.status]}
              />
              {data.metaItems.map((item, index) => (
                <Fragment key={`${item}-${index}`}>
                  <span className={classNames.metaDivider}>•</span>
                  <Text type='secondary'>{item}</Text>
                </Fragment>
              ))}
            </div>
          </div>
        </div>

        {headerActions ? (
          <div className={classNames.headerActions}>
            {headerActions}
          </div>
        ) : null}
      </header>

      <section className={classNames.summaryCard}>
        <div className={classNames.progressSection}>
          <div className={classNames.progressHeader}>
            <span className={classNames.progressLabel}>{t('progressLabel')}</span>
          </div>
          <Progress
            percent={data.progressPercent}
            showInfo={false}
            size={{ height: 8 }}
            strokeLinecap='round'
            strokeColor={progressStrokeColor}
            railColor={progressRailColor}
            className={classNames.progressBar}
          />
          <span className={classNames.progressValue}>{data.progressPercent}%</span>
        </div>

        <div className={classNames.infoGrid}>
          {data.infoItems.map((item) => (
            <div
              key={item.label}
              className={classNames.infoItem}
              data-tone={item.tone ?? 'default'}
            >
              <span className={classNames.infoLabel}>{item.label}</span>
              <span className={classNames.infoValue}>{item.value}</span>
            </div>
          ))}
        </div>

        <p className={classNames.description}>
          {data.description.trim() || t('emptyDescription')}
        </p>
      </section>

      <section className={classNames.tableCard}>
        <Table<ProjectMilestoneDetailTicketRow>
          rowKey='key'
          columns={columns}
          dataSource={data.ticketRows}
          pagination={false}
          scroll={tableScroll}
          locale={{
            emptyText: emptyTicketRenderer ?? <Result status='info' title={t('ticketEmpty')} />,
          }}
        />
      </section>
    </>
  );
}
