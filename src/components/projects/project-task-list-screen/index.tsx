'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import { PlusOutlined } from '@/components/common/icons';
import {
  Alert,
  Avatar,
  Button,
  Dropdown,
  Empty,
  Space,
  Table,
  Typography,
  message,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import type { MenuProps, TableColumnsType } from 'antd';
import type {
  FilterValue,
  TablePaginationConfig,
} from 'antd/es/table/interface';
import {
  createTableMultiFilterDropdown,
  renderTableFilterIcon,
} from '@/components/common/table-filter-dropdown';
import ShiTagBasicStatus, { type ShiTagBasicStatusTone } from '@/components/common/shi-tag/basic-status';
import ProfileAvatar from '@/components/common/profile-avatar';
import { useTranslations } from 'next-intl';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import type { ProjectTaskListScreenActions } from './actions';
import {
  getProjectTaskPriorityTone,
  getProjectTaskProgressTone,
} from './project-task-list-screen.presentation';
import ProjectTaskListSearchBuilder from './project-task-list-search-builder';
import type {
  ProjectTaskListFilters,
  ProjectTaskListScreenData,
  ProjectTaskPriority,
  ProjectTaskProgressStatus,
  ProjectTaskRow,
  ProjectTaskType,
} from './types';
import styles from './project-task-list-screen.module.css';

type ProjectTaskListScreenProps = {
  data: ProjectTaskListScreenData;
  actions: ProjectTaskListScreenActions;
};

type HeaderLabelProps = {
  label: string;
};

type InlineTagOption<TValue extends string> = {
  value: TValue;
  label: string;
  tone: ShiTagBasicStatusTone;
};

type InlineTagEditorProps<TValue extends string> = {
  sectionLabel: string;
  options: InlineTagOption<TValue>[];
  value: TValue;
  label: string;
  tone: ShiTagBasicStatusTone;
  open: boolean;
  disabled?: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  onSelect: (nextValue: TValue) => void;
  triggerAriaLabel: string;
};

const { Text, Title } = Typography;

const toFilterValues = (filters: Record<string, FilterValue | null>, key: keyof ProjectTaskListFilters) => (
  Array.isArray(filters[key]) ? filters[key].map(String) : []
);

const buildInlineEditorKey = (
  row: ProjectTaskRow,
  field: 'priority' | 'progressStatus',
) => `${row.pmsId}:${row.taskId}:${field}`;

function InlineTagEditor<TValue extends string>({
  sectionLabel,
  options,
  value,
  label,
  tone,
  open,
  disabled = false,
  onOpenChange,
  onSelect,
  triggerAriaLabel,
}: InlineTagEditorProps<TValue>) {
  const menuItems: MenuProps['items'] = [
    {
      key: '__section-label',
      disabled: true,
      label: <span className={styles.inlineTagDropdownSectionLabel}>{sectionLabel}</span>,
      className: styles.inlineTagDropdownSectionItem,
    },
    ...options.map((option) => ({
      key: option.value,
      label: (
        <ShiTagBasicStatus
          value={option.label}
          tone={option.tone}
          className={styles.inlineTagDropdownOptionTag}
        />
      ),
    })),
  ];

  return (
    <Dropdown
      trigger={['click']}
      placement='bottomLeft'
      classNames={{ root: styles.inlineTagDropdownOverlay }}
      open={open}
      onOpenChange={(nextOpen) => {
        if (disabled) {
          return;
        }
        onOpenChange(nextOpen);
      }}
      menu={{
        items: menuItems,
        selectable: true,
        selectedKeys: [value],
        onClick: ({ key, domEvent }) => {
          domEvent.stopPropagation();

          if (key === '__section-label') {
            return;
          }

          onSelect(key as TValue);
        },
      }}
    >
      <button
        type='button'
        aria-label={triggerAriaLabel}
        aria-haspopup='menu'
        aria-expanded={open}
        disabled={disabled}
        className={styles.inlineTagTrigger}
        onClick={(event) => {
          event.stopPropagation();
        }}
        onKeyDown={(event) => {
          event.stopPropagation();
        }}
      >
        <ShiTagBasicStatus value={label} tone={tone} />
      </button>
    </Dropdown>
  );
}

function HeaderLabel({ label }: HeaderLabelProps) {
  return label;
}

export default function ProjectTaskListScreen({ data, actions }: ProjectTaskListScreenProps) {
  const [messageApi, contextHolder] = message.useMessage();
  const [openInlineEditorKey, setOpenInlineEditorKey] = useState<string | null>(null);
  const [pendingInlineEditorKey, setPendingInlineEditorKey] = useState<string | null>(null);
  const t = useTranslations('repository.projectPage.taskList');
  const tCommon = useTranslations('common');
  const tMr = useTranslations('mr');
  const handledToastMessageRef = useRef<string | null>(null);

  useEffect(() => {
    if (!data.createdToastMessage || handledToastMessageRef.current === data.createdToastMessage) {
      return;
    }

    handledToastMessageRef.current = data.createdToastMessage;
    void messageApi.success(data.createdToastMessage);
  }, [data.createdToastMessage, messageApi]);

  const runAction = useCallback(async (runner: () => Promise<void> | void) => {
    try {
      await runner();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('actionFailed');
      messageApi.error(errorMessage);
    }
  }, [messageApi, t]);

  const handleSelectTask = useCallback((row: ProjectTaskRow) => {
    void runAction(() => actions.onSelectTask(row));
  }, [actions, runAction]);

  const handleInlineEditorOpenChange = useCallback((editorKey: string, nextOpen: boolean) => {
    setOpenInlineEditorKey((currentKey) => {
      if (nextOpen) {
        return editorKey;
      }

      return currentKey === editorKey ? null : currentKey;
    });
  }, []);

  const taskTypeLabelMap = useMemo<Record<ProjectTaskType, string>>(() => ({
    TASK: t('taskTypes.task'),
    BUG: t('taskTypes.bug'),
    EPIC: t('taskTypes.epic'),
  }), [t]);

  const priorityLabelMap = useMemo<Record<ProjectTaskPriority, string>>(() => ({
    low: t('priority.low'),
    medium: t('priority.medium'),
    high: t('priority.high'),
  }), [t]);

  const progressLabelMap = useMemo<Record<ProjectTaskProgressStatus, string>>(() => ({
    in_progress: t('progressStatus.inProgress'),
    completed: t('progressStatus.completed'),
    not_started: t('progressStatus.notStarted'),
  }), [t]);

  const priorityInlineOptions = useMemo<InlineTagOption<ProjectTaskPriority>[]>(() => ([
    {
      value: 'high',
      label: priorityLabelMap.high,
      tone: getProjectTaskPriorityTone('high'),
    },
    {
      value: 'medium',
      label: priorityLabelMap.medium,
      tone: getProjectTaskPriorityTone('medium'),
    },
    {
      value: 'low',
      label: priorityLabelMap.low,
      tone: getProjectTaskPriorityTone('low'),
    },
  ]), [priorityLabelMap]);

  const resolveProgressInlineOptions = useCallback((row: ProjectTaskRow): InlineTagOption<string>[] => {
    return (row.statusColumnOptions ?? [])
      .filter((option) => Number.isFinite(option.columnId))
      .map((option) => ({
        value: String(option.columnId),
        label: option.label,
        tone: getProjectTaskProgressTone(option.progressStatus),
      }));
  }, []);

  const handleUpdatePriority = useCallback((row: ProjectTaskRow, nextPriority: ProjectTaskPriority) => {
    const editorKey = buildInlineEditorKey(row, 'priority');

    setOpenInlineEditorKey(null);
    setPendingInlineEditorKey(editorKey);

    void runAction(async () => {
      await actions.onUpdatePriority(row, nextPriority);
    }).finally(() => {
      setPendingInlineEditorKey((currentKey) => (currentKey === editorKey ? null : currentKey));
    });
  }, [actions, runAction]);

  const handleUpdateProgressStatus = useCallback((
    row: ProjectTaskRow,
    nextStatusColumnId: number,
  ) => {
    const editorKey = buildInlineEditorKey(row, 'progressStatus');

    setOpenInlineEditorKey(null);
    setPendingInlineEditorKey(editorKey);

    void runAction(async () => {
      await actions.onUpdateProgressStatus(row, nextStatusColumnId);
    }).finally(() => {
      setPendingInlineEditorKey((currentKey) => (currentKey === editorKey ? null : currentKey));
    });
  }, [actions, runAction]);

  const resetLabel = tMr('table.filterReset');
  const doneLabel = tMr('table.filterDone');
  const resolveProgressStatusLabel = useCallback((row: ProjectTaskRow) => {
    return row.progressStatusLabel.trim() || progressLabelMap[row.progressStatus];
  }, [progressLabelMap]);

  const handleTableChange = useCallback((
    _pagination: TablePaginationConfig,
    filters: Record<string, FilterValue | null>,
  ) => {
    const nextFilters: ProjectTaskListFilters = {
      projectName: toFilterValues(filters, 'projectName'),
      taskType: toFilterValues(filters, 'taskType'),
      priority: toFilterValues(filters, 'priority'),
      progressStatus: toFilterValues(filters, 'progressStatus'),
    };

    void runAction(() => actions.onChangeFilters(nextFilters));
  }, [actions, runAction]);

  const columns = useMemo<TableColumnsType<ProjectTaskRow>>(() => {
    return [
      {
        title: <HeaderLabel label={t('columns.projectName')} />,
        dataIndex: 'projectName',
        key: 'projectName',
        width: 260,
        filterDropdown: createTableMultiFilterDropdown({
          options: data.filterOptions.projectName,
          resetLabel,
          doneLabel,
        }),
        filterIcon: renderTableFilterIcon,
        filteredValue: data.filters.projectName.length > 0 ? data.filters.projectName : null,
        filterMultiple: true,
        onFilter: (value, record) => record.projectName === String(value),
        render: (value: string) => <Text>{value}</Text>,
      },
      {
        title: <HeaderLabel label={t('columns.taskName')} />,
        key: 'taskName',
        dataIndex: 'taskName',
        width: 320,
        render: (_value: string, row) => {
          return (
            <Space orientation='vertical' size={0} className={styles.taskNameBlock}>
              <Text strong>{row.taskName}</Text>
              <Text type='secondary'>{row.taskCode}</Text>
            </Space>
          );
        },
      },
      {
        title: <HeaderLabel label={t('columns.taskType')} />,
        dataIndex: 'taskType',
        key: 'taskType',
        width: 120,
        filterDropdown: createTableMultiFilterDropdown({
          options: data.filterOptions.taskType,
          resetLabel,
          doneLabel,
        }),
        filterIcon: renderTableFilterIcon,
        filteredValue: data.filters.taskType.length > 0 ? data.filters.taskType : null,
        filterMultiple: true,
        onFilter: (value, record) => record.taskType === value,
        render: (value: ProjectTaskType) => <Text>{taskTypeLabelMap[value]}</Text>,
      },
      {
        title: <HeaderLabel label={t('columns.priority')} />,
        dataIndex: 'priority',
        key: 'priority',
        width: 120,
        filterDropdown: createTableMultiFilterDropdown({
          options: data.filterOptions.priority,
          resetLabel,
          doneLabel,
        }),
        filterIcon: renderTableFilterIcon,
        filteredValue: data.filters.priority.length > 0 ? data.filters.priority : null,
        filterMultiple: true,
        onFilter: (value, record) => record.priority === value,
        render: (value: ProjectTaskPriority, row) => {
          const editorKey = buildInlineEditorKey(row, 'priority');
          const isOpen = openInlineEditorKey === editorKey;
          const isPending = pendingInlineEditorKey === editorKey;
          const disableEditor = isPending || (Boolean(pendingInlineEditorKey) && !isOpen);

          return (
            <InlineTagEditor
              sectionLabel={t('columns.priority')}
              triggerAriaLabel={t('columns.priority')}
              options={priorityInlineOptions}
              value={value}
              label={priorityLabelMap[value]}
              tone={getProjectTaskPriorityTone(value)}
              open={isOpen}
              disabled={disableEditor}
              onOpenChange={(nextOpen) => {
                handleInlineEditorOpenChange(editorKey, nextOpen);
              }}
              onSelect={(nextValue) => {
                handleUpdatePriority(row, nextValue);
              }}
            />
          );
        },
      },
      {
        title: <HeaderLabel label={t('columns.progressStatus')} />,
        dataIndex: 'progressStatus',
        key: 'progressStatus',
        width: 120,
        filterDropdown: createTableMultiFilterDropdown({
          options: data.filterOptions.progressStatus,
          resetLabel,
          doneLabel,
        }),
        filterIcon: renderTableFilterIcon,
        filteredValue: data.filters.progressStatus.length > 0 ? data.filters.progressStatus : null,
        filterMultiple: true,
        onFilter: (value, record) => resolveProgressStatusLabel(record) === String(value),
        render: (value: ProjectTaskProgressStatus, row) => {
          const editorKey = buildInlineEditorKey(row, 'progressStatus');
          const isOpen = openInlineEditorKey === editorKey;
          const isPending = pendingInlineEditorKey === editorKey;
          const progressInlineOptions = resolveProgressInlineOptions(row);
          const currentStatusColumnValue = typeof row.statusColumnId === 'number'
            ? String(row.statusColumnId)
            : progressInlineOptions[0]?.value ?? '';
          const disableEditor = isPending
            || (Boolean(pendingInlineEditorKey) && !isOpen)
            || progressInlineOptions.length === 0;

          return (
            <InlineTagEditor
              sectionLabel={t('columns.progressStatus')}
              triggerAriaLabel={t('columns.progressStatus')}
              options={progressInlineOptions}
              value={currentStatusColumnValue}
              label={resolveProgressStatusLabel(row)}
              tone={getProjectTaskProgressTone(value)}
              open={isOpen}
              disabled={disableEditor}
              onOpenChange={(nextOpen) => {
                handleInlineEditorOpenChange(editorKey, nextOpen);
              }}
              onSelect={(nextValue) => {
                const parsedStatusColumnId = Number(nextValue);
                if (!Number.isFinite(parsedStatusColumnId)) {
                  return;
                }

                handleUpdateProgressStatus(row, parsedStatusColumnId);
              }}
            />
          );
        },
      },
      {
        title: <HeaderLabel label={t('columns.assignee')} />,
        dataIndex: 'assignee',
        key: 'assignee',
        width: 270,
        render: (_, row) => {
          const assigneeName = row.assignee.name.trim() || '-';

          if (row.assignee.type === 'group') {
            return (
              <Space size='small' className={styles.assigneeWrap}>
                <Avatar.Group size={32}>
                  <ProfileAvatar
                    name={assigneeName}
                    avatarSrc={row.assignee.avatarImageSrc}
                    size={32}
                  />
                  <Avatar>+{row.assignee.extraCount}</Avatar>
                </Avatar.Group>
                <Text>{tCommon('assigneeGroup', { name: assigneeName, count: row.assignee.extraCount })}</Text>
              </Space>
            );
          }

          return (
            <Space size='small' className={styles.assigneeWrap}>
              <ProfileAvatar
                name={assigneeName}
                avatarSrc={row.assignee.avatarImageSrc}
                size={32}
              />
              <Text>{assigneeName}</Text>
            </Space>
          );
        },
      },
    ];
  }, [
    priorityLabelMap,
    priorityInlineOptions,
    openInlineEditorKey,
    pendingInlineEditorKey,
    handleInlineEditorOpenChange,
    handleUpdatePriority,
    handleUpdateProgressStatus,
    resolveProgressInlineOptions,
    data.filterOptions.priority,
    data.filterOptions.progressStatus,
    data.filterOptions.projectName,
    data.filterOptions.taskType,
    data.filters.priority,
    data.filters.progressStatus,
    data.filters.projectName,
    data.filters.taskType,
    doneLabel,
    resolveProgressStatusLabel,
    resetLabel,
    t,
    tCommon,
    taskTypeLabelMap,
  ]);

  return (
    <div className={`${styles.screen} content-1604-fixed`}>
      {contextHolder}

      <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />

      <header className={styles.headerWrap}>
        <Title level={2} className={styles.title}>{data.title}</Title>
      </header>

      <div className={styles.controls}>
        <div className={styles.searchBuilderWrap}>
          <ProjectTaskListSearchBuilder
            scope={data.completedMilestoneLabel ? {
              label: data.completedMilestoneLabel,
              onClear: actions.onClearCompletedMilestone,
            } : undefined}
            placeholder={data.searchPlaceholder}
            criteria={data.searchCriteria}
            suggestions={data.searchSuggestions}
            searchAriaLabel={tCommon('search')}
            onSubmit={(criteria) => runAction(() => actions.onSearch(criteria))}
          />
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          className={styles.createButton}
          onClick={() => {
            void runAction(actions.onCreateTask);
          }}
        >
          {data.createButtonLabel}
        </Button>
      </div>

      <div className={styles.tableWrap}>
        {data.errorMessage ? (
          <Alert
            type="error"
            showIcon
            title={data.errorMessage}
            className={styles.errorAlert}
          />
        ) : null}

        <Table<ProjectTaskRow>
          rowKey="key"
          columns={columns}
          dataSource={data.rows}
          loading={data.isLoading}
          onChange={handleTableChange}
          onRow={(row) => ({
            className: styles.clickableRow,
            tabIndex: 0,
            onClick: () => {
              handleSelectTask(row);
            },
            onKeyDown: (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleSelectTask(row);
              }
            },
          })}
          pagination={false}
          tableLayout="fixed"
          className={styles.table}
          locale={{
            emptyText: data.isLoading ? null : (
              <div className='page-empty-state'>
                <Empty image={(<RepositoryEmptyStateImage />)} description={data.emptyDescription} />
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
}
