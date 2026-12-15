'use client';

import dayjs, { type Dayjs } from 'dayjs';
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  } from 'react';
import type { CSSProperties,
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent } from 'react';
import {
  closestCorners,
  DndContext,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  } from '@dnd-kit/core';
import type { Transform } from '@dnd-kit/utilities';
import {
  Button,
  DatePicker,
  Dropdown,
  Drawer,
  Empty,
  Form,
  Input,
  Progress,
  Radio,
  Result,
  Select,
  Table,
  Tooltip,
  Typography,
  message,
  theme,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import type { TableColumnsType } from 'antd';
import type {
  FilterValue,
  TablePaginationConfig,
} from 'antd/es/table/interface';
import type { TooltipRef } from 'antd/es/tooltip';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  DownOutlined,
  EditOutlined,
  ExportOutlined,
  LeftOutlined,
  PlusOutlined,
  RightOutlined,
  ShiIconCircleDot,
  ShiIconDiamondFill,
  ShiIconPanelLeft,
} from '@/components/common/icons';
import {
  createTableMultiFilterDropdown,
  renderTableFilterIcon,
} from '@/components/common/table-filter-dropdown';
import { useLocale, useTranslations } from 'next-intl';
import CommonStatusTag, { type StatusTagTone } from '@/components/common/shi-tag/status';
import { BasicModal } from '@/components/layout';
import MilestoneDetailContent from '@/components/projects/project-milestone-detail-screen/MilestoneDetailContent';
import { projectSidePanelDrawerSize } from '@/lib/constants/drawer';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';
import {
  getMilestoneTimelineDayOffset,
  resizeMilestoneTimelineStartDate,
  resizeMilestoneTimelineEndDate,
  shiftMilestoneTimelineDateRange,
} from '@/lib/projects/milestone-timeline-drag';
import {
  formatMilestoneTimelineRangeLabel,
  formatMilestoneTimelineTodayLabel,
} from '@/lib/projects/milestone-timeline-tooltips';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import ProjectMilestoneListSearchBuilder from './project-milestone-list-search-builder';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import type { ProjectMilestoneBrowserScreenActions } from './actions';
import type { ProjectMilestoneFormValues } from '@/components/projects/project-milestone-form-screen/types';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import {
  buildTimelineRenderedRows,
  type TimelineRenderedRow,
} from './timeline-render-metrics';
import { resolveMilestoneResizePreview } from './timeline-milestone-resize-preview';
import { resolveTimelineOffscreenState } from './timeline-offscreen-state';
import { resolveTimelineGridBackgroundStyle } from './timeline-grid-style';
import {
  resolveAutoShiftHorizontalWheelDelta,
  resolveAutoShiftTimelineWindowDirection,
  resolveAutoShiftTimelineWindowDirectionByEdge,
  resolveAutoShiftTimelineWindowDirectionOnEdge,
} from './timeline-auto-window-shift';
import { getTimelineScaleDayWidth } from '@/lib/projects/milestone-timeline-header';
import type {
  ProjectMilestoneBrowserDetailPanelData,
  ProjectMilestoneBrowserScreenData,
  ProjectMilestoneListRow,
  ProjectMilestoneTimelineRow,
} from './types';
import TicketDetailDrawer from './TicketDetailDrawer';
import styles from './project-milestone-browser-screen.module.css';

type ProjectMilestoneBrowserScreenProps = {
  data: ProjectMilestoneBrowserScreenData;
  actions: ProjectMilestoneBrowserScreenActions;
};

const { Title, Text } = Typography;

type FigmaPaletteTheme = {
  token: Record<string, string | number>;
  components?: {
    Drawer?: {
      colorBgElevated?: string;
    };
  };
};

type TimelineTicketDragPayload = {
  type: 'ticket';
  ticketId: string;
  milestoneId: string;
  label: string;
  secondaryLabel?: string;
};
type TimelineMilestoneDragPayload = {
  type: 'milestone';
  milestoneId: string;
  startDate: string;
  endDate: string;
  label: string;
};
type TimelineMilestoneResizeEndPayload = {
  type: 'milestone_resize_end';
  milestoneId: string;
  startDate: string;
  endDate: string;
  label: string;
};
type TimelineMilestoneResizeStartPayload = {
  type: 'milestone_resize_start';
  milestoneId: string;
  startDate: string;
  endDate: string;
  label: string;
};
type TimelineMilestoneDropPayload = {
  type: 'milestone_target';
  milestoneId: string;
};
type MilestoneTooltipPointer = {
  x: number;
  y: number;
};
type TimelinePostJumpReveal = {
  rowKey: string;
  preferredDirection: 'left' | 'right';
  remainingChecks: number;
};
type PendingTicketEditNotice = {
  type: 'success' | 'error';
  message: string;
};
type PendingAutoShiftWindow = {
  direction: 'prev' | 'next';
  fromWindowStartDate?: string;
  restoreScrollLeft: number;
};

const TIMELINE_TICKET_DRAG_PREFIX = 'milestone-ticket:';
const TIMELINE_MILESTONE_DRAG_PREFIX = 'milestone:';
const TIMELINE_MILESTONE_RESIZE_START_PREFIX = 'milestone-resize-start:';
const TIMELINE_MILESTONE_RESIZE_END_PREFIX = 'milestone-resize-end:';
const TIMELINE_MILESTONE_DROP_PREFIX = 'milestone-drop:';
const TIMELINE_OFFSCREEN_JUMP_BUTTON_SIZE_PX = 24;
const TIMELINE_MILESTONE_MOVE_HOLD_DELAY_MS = 180;
const TIMELINE_MILESTONE_MOVE_HOLD_TOLERANCE_PX = 6;
const TIMELINE_MILESTONE_RESIZE_EDGE_PX = 6;
const TIMELINE_POST_JUMP_REVEAL_MAX_CHECKS = 8;
const TIMELINE_POST_JUMP_REVEAL_CHECK_INTERVAL_MS = 80;
const TIMELINE_HEADER_GROUP_MIN_LABEL_WIDTH_PX = 72;
const TIMELINE_AUTO_SHIFT_LEFT_EDGE_THRESHOLD_PX = 2;
const TIMELINE_AUTO_SHIFT_WHEEL_INTENT_THRESHOLD_PX = 8;
const TIMELINE_AUTO_SHIFT_COOLDOWN_MS = 320;
const TIMELINE_AUTO_SHIFT_WHEEL_STEP_RATIO = 0.35;
const TIMELINE_AUTO_SHIFT_WHEEL_STEP_MIN_PX = 160;
const TIMELINE_MIN_VISIBLE_ROWS = 16;

const toFilterValues = (filters: Record<string, FilterValue | null>, key: string) => (
  Array.isArray(filters[key]) ? filters[key].map(String) : []
);

type MilestoneDetailEditFormValues = {
  name: string;
  description?: string;
  ticketIds?: string[];
  startDate?: Dayjs;
  endDate?: Dayjs;
};

const toPickerValue = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const parsed = dayjs(value);
  return parsed.isValid() ? parsed : undefined;
};

const normalizeTicketIds = (value?: string[]) => {
  return Array.from(new Set((value ?? []).map((item) => item.trim()).filter(Boolean)));
};

const normalizeMilestoneEditDateValue = (value?: Dayjs | string) => {
  if (!value) {
    return '';
  }

  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : '';
};

const serializeMilestoneDetailEditValues = (values: Partial<MilestoneDetailEditFormValues>) => {
  return JSON.stringify({
    name: values.name?.trim() ?? '',
    description: values.description ?? '',
    ticketIds: [...normalizeTicketIds(values.ticketIds)].sort(),
    startDate: normalizeMilestoneEditDateValue(values.startDate),
    endDate: normalizeMilestoneEditDateValue(values.endDate),
  });
};

const resolveTimelineTicketDragPayload = (value: unknown): TimelineTicketDragPayload | undefined => {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const record = value as Partial<TimelineTicketDragPayload>;
  if (
    record.type !== 'ticket'
    || typeof record.ticketId !== 'string'
    || typeof record.milestoneId !== 'string'
    || typeof record.label !== 'string'
  ) {
    return undefined;
  }

  return {
    type: 'ticket',
    ticketId: record.ticketId,
    milestoneId: record.milestoneId,
    label: record.label,
    secondaryLabel: typeof record.secondaryLabel === 'string' ? record.secondaryLabel : undefined,
  };
};

const resolveTimelineMilestoneDropPayload = (value: unknown): TimelineMilestoneDropPayload | undefined => {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const record = value as Partial<TimelineMilestoneDropPayload>;
  if (record.type !== 'milestone_target' || typeof record.milestoneId !== 'string') {
    return undefined;
  }

  return {
    type: 'milestone_target',
    milestoneId: record.milestoneId,
  };
};

const resolveTimelineMilestoneDragPayload = (value: unknown): TimelineMilestoneDragPayload | undefined => {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const record = value as Partial<TimelineMilestoneDragPayload>;
  if (
    record.type !== 'milestone'
    || typeof record.milestoneId !== 'string'
    || typeof record.startDate !== 'string'
    || typeof record.endDate !== 'string'
    || typeof record.label !== 'string'
  ) {
    return undefined;
  }

  return {
    type: 'milestone',
    milestoneId: record.milestoneId,
    startDate: record.startDate,
    endDate: record.endDate,
    label: record.label,
  };
};

const resolveTimelineMilestoneResizeEndPayload = (value: unknown): TimelineMilestoneResizeEndPayload | undefined => {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const record = value as Partial<TimelineMilestoneResizeEndPayload>;
  if (
    record.type !== 'milestone_resize_end'
    || typeof record.milestoneId !== 'string'
    || typeof record.startDate !== 'string'
    || typeof record.endDate !== 'string'
    || typeof record.label !== 'string'
  ) {
    return undefined;
  }

  return {
    type: 'milestone_resize_end',
    milestoneId: record.milestoneId,
    startDate: record.startDate,
    endDate: record.endDate,
    label: record.label,
  };
};

const resolveTimelineMilestoneResizeStartPayload = (value: unknown): TimelineMilestoneResizeStartPayload | undefined => {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const record = value as Partial<TimelineMilestoneResizeStartPayload>;
  if (
    record.type !== 'milestone_resize_start'
    || typeof record.milestoneId !== 'string'
    || typeof record.startDate !== 'string'
    || typeof record.endDate !== 'string'
    || typeof record.label !== 'string'
  ) {
    return undefined;
  }

  return {
    type: 'milestone_resize_start',
    milestoneId: record.milestoneId,
    startDate: record.startDate,
    endDate: record.endDate,
    label: record.label,
  };
};

const getTimelineDragTransform = (
  transform: Transform | null | undefined,
  axis: 'free' | 'x-only',
) => {
  if (!transform) {
    return undefined;
  }

  if (axis === 'x-only') {
    return `translate3d(${String(transform.x)}px, 0, 0) translateY(-50%)`;
  }

  return `translate3d(${String(transform.x)}px, ${String(transform.y)}px, 0) translateY(-50%)`;
};

const isScrollableElement = (element: HTMLElement) => {
  const { overflowY, overflow } = window.getComputedStyle(element);
  return [overflowY, overflow].some((value) => ['auto', 'scroll', 'overlay'].includes(value));
};

const findScrollObserverRoot = (element: HTMLElement): HTMLElement | null => {
  let current = element.parentElement;

  while (current) {
    if (isScrollableElement(current)) {
      return current;
    }
    current = current.parentElement;
  }

  return null;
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

const getProgressTrackClassName = (percent: number) => {
  if (percent >= 100) {
    return styles.progressTrackCompleted;
  }
  if (percent > 0) {
    return styles.progressTrackActive;
  }
  return styles.progressTrackIdle;
};

const getPaletteTokenValue = (tokenName: string, isDarkTheme: boolean) => {
  const source = (isDarkTheme ? darkFigmaTokens : lightFigmaTokens) as FigmaPaletteTheme;
  return String(source.token[tokenName] ?? '');
};

function ProgressValue({ percent }: { percent: number }) {
  return (
    <div className={styles.progressWrap}>
      <Progress
        percent={percent}
        showInfo={false}
        size={{ height: 8 }}
        strokeLinecap='round'
        strokeColor='var(--milestone-timeline-bar-fill)'
        railColor='var(--milestone-progress-rail)'
        className={`${styles.progressTrack} ${getProgressTrackClassName(percent)}`}
      />
      <span className={styles.progressValue}>{percent}%</span>
    </div>
  );
}

function HeaderLabel({ label }: { label: string }) {
  return <span className={styles.tableHeaderLabel}>{label}</span>;
}

type MilestoneDetailDrawerProps = {
  panel: ProjectMilestoneBrowserDetailPanelData;
  rootStyle: CSSProperties;
  isEditing: boolean;
  isSubmittingEdit: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onClose: () => void;
  onOpenTicket: (ticketId: string) => void;
  onStartEdit: (milestoneId: string) => void;
  onCancelEdit: () => void;
  onSubmitEdit: (values: ProjectMilestoneFormValues) => Promise<void>;
  onQuickUpdateTicket?: (
    ticketId: string,
    values: Pick<ProjectMilestoneTicketFormValues, 'progressStatus' | 'priority'>,
  ) => Promise<void>;
};

function MilestoneDetailDrawer({
  panel,
  rootStyle,
  isEditing,
  isSubmittingEdit,
  onDirtyChange,
  onClose,
  onOpenTicket,
  onStartEdit,
  onCancelEdit,
  onSubmitEdit,
  onQuickUpdateTicket,
}: MilestoneDetailDrawerProps) {
  const [form] = Form.useForm<MilestoneDetailEditFormValues>();
  const watchedFormValues = Form.useWatch([], form);
  const initialFormSignatureRef = useRef('');
  const [pendingQuickEdit, setPendingQuickEdit] = useState<{
    ticketId: string;
    field: 'priority' | 'progressStatus';
  } | undefined>(undefined);
  const t = useTranslations('repository.projectPage.milestoneDetail');
  const tForm = useTranslations('repository.projectPage.milestoneForm');
  const tEdit = useTranslations('repository.projectPage.milestoneEdit');
  const tCommon = useTranslations('common');
  const canEdit = Boolean(panel.editForm);
  const canQuickEditTickets = canEdit
    && typeof onQuickUpdateTicket === 'function'
    && (panel.ticketProgressStatusOptions?.length ?? 0) > 0;

  useEffect(() => {
    if (!isEditing || !panel.editForm) {
      return;
    }

    form.setFieldsValue({
      name: panel.editForm.name,
      description: panel.editForm.description,
      ticketIds: panel.editForm.ticketIds,
      startDate: toPickerValue(panel.editForm.startDate),
      endDate: toPickerValue(panel.editForm.endDate),
    });
    initialFormSignatureRef.current = serializeMilestoneDetailEditValues({
      name: panel.editForm.name,
      description: panel.editForm.description,
      ticketIds: panel.editForm.ticketIds,
      startDate: toPickerValue(panel.editForm.startDate),
      endDate: toPickerValue(panel.editForm.endDate),
    });
    onDirtyChange(false);
  }, [form, isEditing, onDirtyChange, panel.editForm]);

  useEffect(() => {
    if (!isEditing || !panel.editForm) {
      onDirtyChange(false);
      return;
    }

    const currentSignature = serializeMilestoneDetailEditValues({
      name: watchedFormValues?.name,
      description: watchedFormValues?.description,
      ticketIds: watchedFormValues?.ticketIds,
      startDate: watchedFormValues?.startDate,
      endDate: watchedFormValues?.endDate,
    });

    onDirtyChange(currentSignature !== initialFormSignatureRef.current);
  }, [isEditing, onDirtyChange, panel.editForm, watchedFormValues]);

  const handleSubmit = async (values: MilestoneDetailEditFormValues) => {
    await onSubmitEdit({
      name: values.name.trim(),
      description: values.description ?? '',
      ticketIds: normalizeTicketIds(values.ticketIds),
      startDate: values.startDate?.format('YYYY-MM-DD'),
      endDate: values.endDate?.format('YYYY-MM-DD'),
    });
  };

  const handleQuickUpdatePriority = useCallback(async (
    ticketId: string,
    nextPriority: ProjectMilestoneTicketFormValues['priority'],
  ) => {
    if (!canQuickEditTickets || !onQuickUpdateTicket || !nextPriority) {
      return;
    }

    const row = panel.detail.ticketRows.find((ticketRow) => ticketRow.ticketId === ticketId);
    if (!row || row.priority === nextPriority) {
      return;
    }

    setPendingQuickEdit({
      ticketId,
      field: 'priority',
    });
    try {
      await onQuickUpdateTicket(ticketId, {
        priority: nextPriority,
      });
    } finally {
      setPendingQuickEdit((current) => (
        current?.ticketId === ticketId && current.field === 'priority'
          ? undefined
          : current
      ));
    }
  }, [canQuickEditTickets, onQuickUpdateTicket, panel.detail.ticketRows]);

  const handleQuickUpdateProgressStatus = useCallback(async (
    ticketId: string,
    nextProgressStatus: ProjectMilestoneTicketFormValues['progressStatus'],
  ) => {
    if (!canQuickEditTickets || !onQuickUpdateTicket || !nextProgressStatus) {
      return;
    }

    const row = panel.detail.ticketRows.find((ticketRow) => ticketRow.ticketId === ticketId);
    const currentStatusColumnId = row?.statusColumnId;
    if (!row || !currentStatusColumnId) {
      return;
    }

    if (String(currentStatusColumnId) === nextProgressStatus) {
      return;
    }

    setPendingQuickEdit({
      ticketId,
      field: 'progressStatus',
    });
    try {
      await onQuickUpdateTicket(ticketId, {
        progressStatus: nextProgressStatus,
      });
    } finally {
      setPendingQuickEdit((current) => (
        current?.ticketId === ticketId && current.field === 'progressStatus'
          ? undefined
          : current
      ));
    }
  }, [canQuickEditTickets, onQuickUpdateTicket, panel.detail.ticketRows]);

  return (
    <Drawer
      open
      size={projectSidePanelDrawerSize}
      title={null}
      closable={false}
      mask={false}
      destroyOnHidden
      rootStyle={rootStyle}
      className={styles.detailDrawer}
      onClose={onClose}
    >
      <div className={styles.detailDrawerContent}>
        {isEditing ? (
          panel.editForm ? (
            <Form<MilestoneDetailEditFormValues>
              form={form}
              layout='vertical'
              className={styles.detailDrawerEditForm}
              onFinish={handleSubmit}
            >
              <div className={styles.detailDrawerHeader}>
                <div className={styles.detailDrawerHeaderMain}>
                  <Title level={3} className={styles.detailDrawerTitle}>{tEdit('title')}</Title>
                  <Text type='secondary'>{tEdit('description')}</Text>
                </div>
                <div className={styles.detailDrawerHeaderActions}>
                  <Button
                    shape='circle'
                    className={styles.detailDrawerCloseButton}
                    icon={<CloseOutlined />}
                    aria-label={tCommon('close')}
                    onClick={onClose}
                  />
                </div>
              </div>

              <Form.Item label={tForm('fields.project')}>
                <Input value={panel.editForm.projectLabel} readOnly />
              </Form.Item>

              <Form.Item
                name='name'
                label={tForm('fields.name')}
                rules={[
                  { required: true, message: tForm('validation.nameRequired') },
                  { whitespace: true, message: tForm('validation.nameRequired') },
                  {
                    validator: async (_, value) => {
                      if (typeof value !== 'string' || value.length === 0) {
                        return;
                      }

                      if (isNameOverMaxLength(value, PMS_NAME_MAX_LENGTH)) {
                        throw new Error(tForm('validation.nameMaxLength'));
                      }
                    },
                  },
                ]}
              >
                <Input
                  placeholder={tForm('placeholders.name')}
                />
              </Form.Item>

              <Form.Item
                name='description'
                label={tForm('fields.description')}
              >
                <Input.TextArea
                  rows={5}
                  placeholder={tForm('placeholders.description')}
                />
              </Form.Item>

              <Form.Item
                name='ticketIds'
                label={tForm('fields.tickets')}
              >
                <Select
                  mode='multiple'
                  showSearch
                  allowClear
                  options={panel.editForm.ticketOptions.map((option) => ({
                    value: option.value,
                    label: option.secondaryLabel
                      ? `${option.label} (${option.secondaryLabel})`
                      : option.label,
                  }))}
                  placeholder={tForm('placeholders.tickets')}
                />
              </Form.Item>

              <div className={styles.detailDrawerDateGrid}>
                <Form.Item
                  name='startDate'
                  label={tForm('fields.startDate')}
                  rules={[{ required: true, message: tForm('validation.startDateRequired') }]}
                >
                  <DatePicker className={styles.detailDrawerDatePicker} />
                </Form.Item>

                <Form.Item
                  name='endDate'
                  label={tForm('fields.endDate')}
                  rules={[
                    { required: true, message: tForm('validation.endDateRequired') },
                    ({ getFieldValue }) => ({
                      validator(_, value: Dayjs | undefined) {
                        const startDate = getFieldValue('startDate') as Dayjs | undefined;
                        if (!startDate || !value || value.isSame(startDate, 'day') || value.isAfter(startDate, 'day')) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error(tForm('validation.endDateAfterStart')));
                      },
                    }),
                  ]}
                >
                  <DatePicker className={styles.detailDrawerDatePicker} />
                </Form.Item>
              </div>

              <div className={styles.detailDrawerEditActions}>
                <Button onClick={onCancelEdit}>
                  {tCommon('cancel')}
                </Button>
                <Button
                  type='primary'
                  loading={isSubmittingEdit}
                  onClick={() => {
                    form.submit();
                  }}
                >
                  {tEdit('submitButtonLabel')}
                </Button>
              </div>
            </Form>
          ) : (
            <Result
              status='error'
              title={tEdit('notFound')}
            />
          )
        ) : (
          <MilestoneDetailContent
            data={panel.detail}
            progressRailColor='var(--milestone-detail-drawer-progress-rail)'
            progressStrokeColor='var(--milestone-timeline-bar-fill)'
            classNames={{
              header: styles.detailDrawerHeader,
              headerMain: styles.detailDrawerHeaderMain,
              titleGroup: styles.detailDrawerHeaderMain,
              title: styles.detailDrawerTitle,
              metaRow: styles.detailDrawerMetaRow,
              metaDivider: styles.detailDrawerMetaDivider,
              headerActions: styles.detailDrawerHeaderActions,
              summaryCard: styles.detailDrawerSummaryCard,
              progressSection: styles.detailDrawerProgressSection,
              progressHeader: styles.detailDrawerProgressHeader,
              progressLabel: styles.detailDrawerProgressLabel,
              progressBar: styles.detailDrawerProgressBar,
              progressBarFill: styles.detailDrawerProgressBarFill,
              progressValue: styles.detailDrawerProgressValue,
              infoGrid: styles.detailDrawerInfoGrid,
              infoItem: styles.detailDrawerInfoItem,
              infoLabel: styles.detailDrawerInfoLabel,
              infoValue: styles.detailDrawerInfoValue,
              description: styles.detailDrawerDescription,
              tableCard: styles.detailDrawerTableCard,
              ticketNameCell: styles.detailTicketNameCell,
              ticketNameButton: styles.detailTicketNameButton,
              ticketName: styles.detailTicketName,
              ticketCode: styles.detailTicketCode,
              ticketTagTrigger: styles.detailTicketTagTrigger,
              assigneeCell: styles.detailAssigneeCell,
              assigneeAvatar: styles.detailAssigneeAvatar,
              assigneeName: styles.detailAssigneeName,
            }}
            titleLevel={3}
            headerActions={(
              <>
                {canEdit ? (
                  <Button
                    icon={<EditOutlined />}
                    onClick={() => {
                      onStartEdit(panel.milestoneId);
                    }}
                  >
                    {t('editButton')}
                  </Button>
                ) : null}
                <Button
                  shape='circle'
                  className={styles.detailDrawerCloseButton}
                  icon={<CloseOutlined />}
                  aria-label={tCommon('close')}
                  onClick={onClose}
                />
              </>
            )}
            tableScroll={{ x: 760 }}
            onOpenTicket={onOpenTicket}
            ticketQuickEdit={canQuickEditTickets
              ? {
                  progressStatusOptions: panel.ticketProgressStatusOptions ?? [],
                  pendingTicketId: pendingQuickEdit?.ticketId,
                  pendingField: pendingQuickEdit?.field,
                  onChangePriority: (ticketId, nextPriority) => {
                    void handleQuickUpdatePriority(ticketId, nextPriority);
                  },
                  onChangeProgressStatus: (ticketId, nextProgressStatus) => {
                    void handleQuickUpdateProgressStatus(ticketId, nextProgressStatus);
                  },
                }
              : undefined}
            emptyTicketRenderer={(
              <Empty
                className={styles.detailDrawerEmptyState}
                image={(<RepositoryEmptyStateImage />)}
                description={(
                  <span className={styles.detailDrawerEmptyStateDescription}>
                    {t('ticketEmpty')}
                  </span>
                )}
              />
            )}
          />
        )}
      </div>
    </Drawer>
  );
}

type TimelineSidebarRowProps = {
  row: TimelineRenderedRow;
  isExpanded: boolean;
  isDropTarget: boolean;
  collapseRowLabel: string;
  expandRowLabel: string;
  onToggleMilestone: (row: ProjectMilestoneTimelineRow) => void;
  onSelectMilestone: (milestoneId: string) => void;
  onSelectTicket: (ticketId: string) => void;
};

function TimelineSidebarRow({
  row,
  isExpanded,
  isDropTarget,
  collapseRowLabel,
  expandRowLabel,
  onToggleMilestone,
  onSelectMilestone,
  onSelectTicket,
}: TimelineSidebarRowProps) {
  const isTicketRow = row.kind === 'ticket' && typeof row.ticketId === 'string';
  const ticketId = isTicketRow ? row.ticketId : undefined;
  const handleSidebarSelect = row.kind === 'milestone'
    ? () => onSelectMilestone(row.milestoneId)
    : ticketId
      ? () => onSelectTicket(ticketId)
      : undefined;
  const handleSidebarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!handleSidebarSelect) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSidebarSelect();
    }
  };

  return (
    <div
      className={[
        styles.timelineSidebarRow,
        row.kind === 'milestone' ? styles.timelineSidebarMilestoneRow : '',
        isDropTarget ? styles.timelineSidebarRowDropTarget : '',
      ].filter(Boolean).join(' ')}
    >
      <div
        className={[
          styles.timelineSidebarRowContent,
          handleSidebarSelect ? styles.timelineSidebarRowContentClickable : '',
        ].filter(Boolean).join(' ')}
        style={{ paddingLeft: `${16 + (Math.max(0, row.depth - 1) * 18)}px` }}
        role={handleSidebarSelect ? 'button' : undefined}
        tabIndex={handleSidebarSelect ? 0 : undefined}
        onClick={handleSidebarSelect}
        onKeyDown={handleSidebarKeyDown}
      >
        {row.collapsible ? (
          <button
            type='button'
            className={styles.timelineToggleButton}
            aria-label={isExpanded ? collapseRowLabel : expandRowLabel}
            onClick={(event) => {
              event.stopPropagation();
              onToggleMilestone(row);
            }}
          >
            {isExpanded ? <DownOutlined /> : <RightOutlined />}
          </button>
        ) : (
          <span className={styles.timelineToggleSpacer} />
        )}

        {row.kind === 'milestone' ? (
          <ShiIconDiamondFill
            className={`${styles.timelineSidebarIcon} ${styles.timelineSidebarMilestoneIcon}`}
          />
        ) : row.kind === 'completed_summary' ? (
          <CheckCircleOutlined
            className={`${styles.timelineSidebarIcon} ${styles.timelineSidebarSummaryIcon}`}
          />
        ) : (
          <ShiIconCircleDot
            className={`${styles.timelineSidebarIcon} ${styles.timelineSidebarTicketIcon}`}
          />
        )}

        <div className={styles.timelineSidebarTextGroup}>
          {row.kind === 'milestone' ? (
            <span className={styles.timelineSidebarMilestoneButton}>
              {row.label}
            </span>
          ) : isTicketRow ? (
            <span className={styles.timelineSidebarTicketButton}>
              <span className={styles.timelineSidebarTicketTitle}>{row.label}</span>
              {row.secondaryLabel ? (
                <span className={styles.timelineSidebarTicketCode}>{row.secondaryLabel}</span>
              ) : null}
            </span>
          ) : (
            <span className={styles.timelineSidebarText}>{row.label}</span>
          )}
        </div>

        {typeof row.countBadge === 'number' ? (
          <span className={styles.timelineCountBadge}>{row.countBadge}</span>
        ) : null}
      </div>
    </div>
  );
}

type TimelineBodyRowProps = {
  row: TimelineRenderedRow;
  canManageMilestones: boolean;
  locale: string;
  isDropTarget: boolean;
  timelineGridBackgroundStyle: CSSProperties;
  timelineDayWidth: number;
  timelineScrollLeft: number;
  timelineViewportWidth: number;
  jumpToLeftItemAriaLabel: (label: string) => string;
  jumpToRightItemAriaLabel: (label: string) => string;
  onCommitMilestoneMove: (payload: {
    milestoneId: string;
    startDate: string;
    endDate: string;
    dayOffset: number;
  }) => void;
  onRevealTimelineBar: (row: TimelineRenderedRow, direction: 'left' | 'right') => void;
  onJumpTimelineToDate: (
    targetDate: string,
    context?: {
      rowKey: string;
      preferredDirection: 'left' | 'right';
    },
  ) => void;
  onSelectMilestone: (milestoneId: string) => void;
  onSelectTicket: (ticketId: string) => void;
};

function TimelineBodyRow({
  row,
  canManageMilestones,
  locale,
  isDropTarget,
  timelineGridBackgroundStyle,
  timelineDayWidth,
  timelineScrollLeft,
  timelineViewportWidth,
  jumpToLeftItemAriaLabel,
  jumpToRightItemAriaLabel,
  onCommitMilestoneMove,
  onRevealTimelineBar,
  onJumpTimelineToDate,
  onSelectMilestone,
  onSelectTicket,
}: TimelineBodyRowProps) {
  const isTicketRow = row.kind === 'ticket' && typeof row.ticketId === 'string';
  const isMilestoneRow = row.kind === 'milestone';
  const canAdjustMilestoneTimeline = (
    canManageMilestones
    && isMilestoneRow
    && Boolean(row.startDate && row.endDate && row.renderedBar)
  );
  const ticketDraggablePayload = isTicketRow
    ? {
      type: 'ticket' as const,
      ticketId: row.ticketId,
      milestoneId: row.milestoneId,
      label: row.label,
      secondaryLabel: row.secondaryLabel,
    }
    : undefined;
  const milestoneResizeStartPayload = canAdjustMilestoneTimeline
    ? {
      type: 'milestone_resize_start' as const,
      milestoneId: row.milestoneId,
      startDate: row.startDate,
      endDate: row.endDate,
      label: row.label,
    }
    : undefined;
  const milestoneResizePayload = canAdjustMilestoneTimeline
    ? {
      type: 'milestone_resize_end' as const,
      milestoneId: row.milestoneId,
      startDate: row.startDate,
      endDate: row.endDate,
      label: row.label,
    }
    : undefined;
  const droppablePayload = isMilestoneRow
    ? {
      type: 'milestone_target' as const,
      milestoneId: row.milestoneId,
    }
    : undefined;
  const ticketId = isTicketRow ? row.ticketId : undefined;

  const {
    attributes: ticketAttributes,
    listeners: ticketListeners,
    setNodeRef: setTicketDraggableNodeRef,
    transform: ticketTransform,
  } = useDraggable({
    id: isTicketRow ? `${TIMELINE_TICKET_DRAG_PREFIX}${row.ticketId}` : `${row.key}-static-ticket`,
    data: ticketDraggablePayload,
    disabled: !isTicketRow,
  });
  const {
    attributes: milestoneResizeStartAttributes,
    listeners: milestoneResizeStartListeners,
    setNodeRef: setMilestoneResizeStartHandleNodeRef,
    transform: milestoneResizeStartTransform,
  } = useDraggable({
    id: canAdjustMilestoneTimeline
      ? `${TIMELINE_MILESTONE_RESIZE_START_PREFIX}${row.milestoneId}`
      : `${row.key}-resize-start-disabled`,
    data: milestoneResizeStartPayload,
    disabled: !canAdjustMilestoneTimeline,
  });
  const {
    attributes: milestoneResizeAttributes,
    listeners: milestoneResizeListeners,
    setNodeRef: setMilestoneResizeHandleNodeRef,
    transform: milestoneResizeTransform,
  } = useDraggable({
    id: canAdjustMilestoneTimeline
      ? `${TIMELINE_MILESTONE_RESIZE_END_PREFIX}${row.milestoneId}`
      : `${row.key}-resize-disabled`,
    data: milestoneResizePayload,
    disabled: !canAdjustMilestoneTimeline,
  });

  const { setNodeRef: setDroppableNodeRef } = useDroppable({
    id: isMilestoneRow ? `${TIMELINE_MILESTONE_DROP_PREFIX}${row.milestoneId}` : `${row.key}-drop-disabled`,
    data: droppablePayload,
    disabled: !isMilestoneRow,
  });
  const [isMilestoneMovePressing, setIsMilestoneMovePressing] = useState(false);
  const [isMilestoneMoveArmed, setIsMilestoneMoveArmed] = useState(false);
  const [isMilestoneMoveDragging, setIsMilestoneMoveDragging] = useState(false);
  const [milestoneMovePreviewDeltaPx, setMilestoneMovePreviewDeltaPx] = useState(0);
  const [milestoneTooltipPointer, setMilestoneTooltipPointer] = useState<MilestoneTooltipPointer | null>(null);
  const milestoneProgressTrackRef = useRef<HTMLSpanElement | null>(null);
  const milestoneTooltipRef = useRef<TooltipRef | null>(null);
  const milestoneMoveHoldTimerRef = useRef<number | null>(null);
  const milestoneMovePointerIdRef = useRef<number | null>(null);
  const milestoneMoveStartXRef = useRef(0);
  const milestoneMoveStartYRef = useRef(0);
  const skipMilestoneClickRef = useRef(false);
  const milestoneMoveWindowCleanupRef = useRef<(() => void) | null>(null);

  const clearMilestoneMoveHoldTimer = useCallback(() => {
    if (typeof window === 'undefined' || milestoneMoveHoldTimerRef.current === null) {
      return;
    }

    window.clearTimeout(milestoneMoveHoldTimerRef.current);
    milestoneMoveHoldTimerRef.current = null;
  }, []);

  const clearMilestoneMoveWindowListeners = useCallback(() => {
    if (!milestoneMoveWindowCleanupRef.current) {
      return;
    }

    milestoneMoveWindowCleanupRef.current();
    milestoneMoveWindowCleanupRef.current = null;
  }, []);

  const resetMilestoneMovePressState = useCallback(() => {
    clearMilestoneMoveHoldTimer();
    clearMilestoneMoveWindowListeners();
    milestoneMovePointerIdRef.current = null;
    setIsMilestoneMovePressing(false);
    setIsMilestoneMoveArmed(false);
    setIsMilestoneMoveDragging(false);
    setMilestoneMovePreviewDeltaPx(0);
  }, [clearMilestoneMoveHoldTimer, clearMilestoneMoveWindowListeners]);

  useEffect(() => {
    return () => {
      resetMilestoneMovePressState();
    };
  }, [resetMilestoneMovePressState]);

  const handleMilestoneMovePointerDown = useCallback((event: ReactPointerEvent<HTMLSpanElement>) => {
    if (!canAdjustMilestoneTimeline || event.button !== 0 || typeof window === 'undefined') {
      return;
    }

    resetMilestoneMovePressState();

    setIsMilestoneMovePressing(true);
    setIsMilestoneMoveArmed(false);

    const pointerId = event.pointerId;
    const initialX = event.clientX;
    const initialY = event.clientY;
    milestoneMovePointerIdRef.current = pointerId;
    milestoneMoveStartXRef.current = initialX;
    milestoneMoveStartYRef.current = initialY;
    let isCancelled = false;
    let isMoveDragActive = false;

    const clearWindowListeners = () => {
      window.removeEventListener('pointermove', handleWindowPointerMove, true);
      window.removeEventListener('pointerup', handleWindowPointerUp, true);
      window.removeEventListener('pointercancel', handleWindowPointerCancel, true);
    };

    const cancelPendingMoveActivation = () => {
      if (isCancelled) {
        return;
      }

      isCancelled = true;
      clearMilestoneMoveHoldTimer();
      clearWindowListeners();
      milestoneMoveWindowCleanupRef.current = null;
      setIsMilestoneMovePressing(false);
      setIsMilestoneMoveArmed(false);
      setIsMilestoneMoveDragging(false);
      setMilestoneMovePreviewDeltaPx(0);
      isMoveDragActive = false;
    };

    const handleWindowPointerMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId || isCancelled) {
        return;
      }

      if (isMoveDragActive) {
        setMilestoneMovePreviewDeltaPx(moveEvent.clientX - milestoneMoveStartXRef.current);
        moveEvent.preventDefault();
        return;
      }

      const deltaX = Math.abs(moveEvent.clientX - initialX);
      const deltaY = Math.abs(moveEvent.clientY - initialY);
      if (
        milestoneMoveHoldTimerRef.current !== null
        && (deltaX > TIMELINE_MILESTONE_MOVE_HOLD_TOLERANCE_PX || deltaY > TIMELINE_MILESTONE_MOVE_HOLD_TOLERANCE_PX)
      ) {
        cancelPendingMoveActivation();
      }
    };

    const handleWindowPointerUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) {
        return;
      }

      if (isMoveDragActive && row.startDate && row.endDate) {
        const dayOffset = getMilestoneTimelineDayOffset(
          upEvent.clientX - milestoneMoveStartXRef.current,
          timelineDayWidth,
        );

        if (dayOffset !== 0) {
          skipMilestoneClickRef.current = true;
          onCommitMilestoneMove({
            milestoneId: row.milestoneId,
            startDate: row.startDate,
            endDate: row.endDate,
            dayOffset,
          });
        }
      }

      cancelPendingMoveActivation();
    };

    const handleWindowPointerCancel = (cancelEvent: PointerEvent) => {
      if (cancelEvent.pointerId !== pointerId) {
        return;
      }

      cancelPendingMoveActivation();
    };

    window.addEventListener('pointermove', handleWindowPointerMove, true);
    window.addEventListener('pointerup', handleWindowPointerUp, true);
    window.addEventListener('pointercancel', handleWindowPointerCancel, true);
    milestoneMoveWindowCleanupRef.current = clearWindowListeners;

    milestoneMoveHoldTimerRef.current = window.setTimeout(() => {
      if (isCancelled) {
        return;
      }

      clearMilestoneMoveHoldTimer();
      setIsMilestoneMovePressing(false);
      setIsMilestoneMoveArmed(true);
      setIsMilestoneMoveDragging(true);
      setMilestoneMovePreviewDeltaPx(0);
      isMoveDragActive = true;
      skipMilestoneClickRef.current = true;
    }, TIMELINE_MILESTONE_MOVE_HOLD_DELAY_MS);
  }, [
    canAdjustMilestoneTimeline,
    clearMilestoneMoveHoldTimer,
    onCommitMilestoneMove,
    resetMilestoneMovePressState,
    row.endDate,
    row.milestoneId,
    row.startDate,
    timelineDayWidth,
  ]);

  const milestoneMoveHandleClassName = [
    styles.timelineMilestoneMoveHandle,
    isMilestoneMoveDragging
      ? styles.timelineMilestoneMoveHandleDragging
      : isMilestoneMoveArmed
        ? styles.timelineMilestoneMoveHandleArmed
        : styles.timelineMilestoneMoveHandleIdle,
    isMilestoneMovePressing ? styles.timelineMilestoneMoveHandlePressing : '',
  ].filter(Boolean).join(' ');

  const barTransformStyle = canAdjustMilestoneTimeline && milestoneMovePreviewDeltaPx !== 0
    ? ({
      transform: `translate3d(${String(milestoneMovePreviewDeltaPx)}px, 0, 0) translateY(-50%)`,
    } satisfies CSSProperties)
    : ticketTransform
    ? ({
      transform: getTimelineDragTransform(
        ticketTransform,
        'free',
      ),
    } satisfies CSSProperties)
    : undefined;
  const milestoneResizePreview = canAdjustMilestoneTimeline && row.renderedBar
    ? resolveMilestoneResizePreview({
      initialLeftPx: row.renderedBar.renderedDurationLeftPx,
      initialWidthPx: row.renderedBar.renderedWidthPx,
      resizeStartDeltaPx: milestoneResizeStartTransform?.x ?? 0,
      resizeEndDeltaPx: milestoneResizeTransform?.x ?? 0,
    })
    : undefined;
  const durationLeftPx = milestoneResizePreview?.leftPx ?? row.renderedBar?.renderedDurationLeftPx ?? 0;
  const durationWidthPx = milestoneResizePreview?.widthPx ?? row.renderedBar?.renderedWidthPx ?? 0;
  const milestoneInteractiveOffsetPx = canAdjustMilestoneTimeline ? milestoneMovePreviewDeltaPx : 0;
  const milestoneResizeStartHandleLeftPx = durationLeftPx + milestoneInteractiveOffsetPx;
  const milestoneResizeHandleLeftPx = Math.max(
    durationLeftPx + milestoneInteractiveOffsetPx,
    durationLeftPx + durationWidthPx - TIMELINE_MILESTONE_RESIZE_EDGE_PX + milestoneInteractiveOffsetPx,
  );

  const durationBarStyle = row.renderedBar
    ? ({
      left: `${durationLeftPx}px`,
      width: `${durationWidthPx}px`,
      ...(canAdjustMilestoneTimeline ? barTransformStyle ?? {} : {}),
    } satisfies CSSProperties)
    : undefined;
  const contentBarStyle = row.renderedBar
    ? ({
      left: `${row.renderedBar.renderedLeftPx}px`,
      ...(barTransformStyle ?? {}),
    } satisfies CSSProperties)
    : undefined;
  const contentBarMinWidthStyle = row.renderedBar
    ? ({
      minWidth: `${row.renderedBar.renderedContentWidthPx}px`,
    } satisfies CSSProperties)
    : undefined;
  const milestoneTooltipTitle = isMilestoneRow && row.startDate && row.endDate
    ? formatMilestoneTimelineRangeLabel(row.startDate, row.endDate, locale)
    : undefined;
  const milestoneResizeHandleStyle = {
    width: `${TIMELINE_MILESTONE_RESIZE_EDGE_PX}px`,
    left: `${milestoneResizeHandleLeftPx}px`,
    right: 'auto',
  } satisfies CSSProperties;
  const milestoneResizeStartHandleStyle = {
    width: `${TIMELINE_MILESTONE_RESIZE_EDGE_PX}px`,
    left: `${milestoneResizeStartHandleLeftPx}px`,
  } satisfies CSSProperties;
  const milestoneMoveHandleStyle = {
    left: `${TIMELINE_MILESTONE_RESIZE_EDGE_PX}px`,
    right: `${TIMELINE_MILESTONE_RESIZE_EDGE_PX}px`,
  } satisfies CSSProperties;
  const isMilestoneTimelineAdjusting = (
    isMilestoneMovePressing
    || isMilestoneMoveArmed
    || isMilestoneMoveDragging
    || Boolean(milestoneResizeStartTransform)
    || Boolean(milestoneResizeTransform)
  );
  const updateMilestoneTooltipPointer = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!milestoneTooltipTitle || isMilestoneTimelineAdjusting) {
      setMilestoneTooltipPointer(null);
      return;
    }

    const progressTrackRect = milestoneProgressTrackRef.current?.getBoundingClientRect();
    if (!progressTrackRect) {
      setMilestoneTooltipPointer(null);
      return;
    }
    const isPointerOverProgressTrack = (
      event.clientX >= progressTrackRect.left
      && event.clientX <= progressTrackRect.right
      && event.clientY >= progressTrackRect.top
      && event.clientY <= progressTrackRect.bottom
    );
    if (!isPointerOverProgressTrack) {
      setMilestoneTooltipPointer(null);
      return;
    }

    const barRect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - barRect.left;
    const y = event.clientY - barRect.top;
    setMilestoneTooltipPointer((current) => (
      current && current.x === x && current.y === y
        ? current
        : { x, y }
    ));
  }, [isMilestoneTimelineAdjusting, milestoneTooltipTitle]);
  const handleMilestoneBarPointerMove = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    updateMilestoneTooltipPointer(event);
  }, [updateMilestoneTooltipPointer]);
  const handleMilestoneBarPointerEnter = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    updateMilestoneTooltipPointer(event);
  }, [updateMilestoneTooltipPointer]);
  const handleMilestoneBarPointerLeave = useCallback(() => {
    setMilestoneTooltipPointer(null);
  }, []);
  const milestoneTooltipAnchorStyle = milestoneTooltipPointer
    ? ({
      left: `${milestoneTooltipPointer.x}px`,
      top: `${milestoneTooltipPointer.y}px`,
    } satisfies CSSProperties)
    : undefined;
  useEffect(() => {
    if (!isMilestoneTimelineAdjusting) {
      return;
    }

    setMilestoneTooltipPointer(null);
  }, [isMilestoneTimelineAdjusting]);
  useEffect(() => {
    if (!milestoneTooltipPointer) {
      return;
    }

    milestoneTooltipRef.current?.forceAlign();
  }, [milestoneTooltipPointer]);
  const offscreenState = resolveTimelineOffscreenState({
    row,
    timelineScrollLeft,
    timelineViewportWidth,
  });
  const offscreenAriaLabel = offscreenState.direction === 'left'
    ? jumpToLeftItemAriaLabel(row.label)
    : offscreenState.direction === 'right'
      ? jumpToRightItemAriaLabel(row.label)
      : undefined;
  const offscreenButtonStyle = offscreenState.offscreenFlag === 1 && offscreenState.direction
    ? ({
      left: `${
        offscreenState.direction === 'left'
          ? timelineScrollLeft + 8
          : Math.max(
            timelineScrollLeft + 8,
            timelineScrollLeft + timelineViewportWidth - TIMELINE_OFFSCREEN_JUMP_BUTTON_SIZE_PX - 8,
          )
      }px`,
    } satisfies CSSProperties)
    : undefined;

  return (
    <div
      ref={isMilestoneRow ? setDroppableNodeRef : undefined}
      className={`${styles.timelineBodyRow} ${isDropTarget ? styles.timelineBodyRowDropTarget : ''}`}
    >
      <div
        className={styles.timelineBodyGrid}
        style={timelineGridBackgroundStyle}
      />

      {row.renderedBar ? (
        row.renderedBar.tone === 'milestone' ? (
          <>
            <div
              className={`${styles.timelineBarDuration} ${styles.timelineMilestoneBarDuration}`}
              style={durationBarStyle}
              aria-hidden
            />
            <div
              className={styles.timelineBarContentShell}
              style={contentBarStyle}
            >
              <div className={styles.timelineMilestoneTooltipHost}>
                <Tooltip
                  ref={milestoneTooltipRef}
                  title={milestoneTooltipTitle}
                  placement='top'
                  open={
                    Boolean(milestoneTooltipTitle)
                    && Boolean(milestoneTooltipPointer)
                    && !isMilestoneTimelineAdjusting
                  }
                >
                  <span
                    className={styles.timelineMilestoneTooltipAnchor}
                    style={milestoneTooltipAnchorStyle}
                    aria-hidden
                  />
                </Tooltip>
                <button
                  type='button'
                  className={`${styles.timelineBarContent} ${styles.timelineMilestoneBar} ${
                    row.renderedBar.layout === 'full'
                      ? styles.timelineMilestoneBarFull
                      : styles.timelineMilestoneBarCompact
                  }`}
                  style={contentBarMinWidthStyle}
                  onPointerEnter={handleMilestoneBarPointerEnter}
                  onPointerMove={handleMilestoneBarPointerMove}
                  onPointerLeave={handleMilestoneBarPointerLeave}
                  onClick={() => {
                    if (skipMilestoneClickRef.current) {
                      skipMilestoneClickRef.current = false;
                      return;
                    }
                    onSelectMilestone(row.milestoneId);
                  }}
                >
                  <span className={styles.timelineMilestoneBarStart}>
                    <span className={styles.timelineMilestoneBarDivider} aria-hidden />
                    <span className={styles.timelineMilestoneBarIdentity}>
                      <ShiIconDiamondFill className={styles.timelineMilestoneBarIcon} />
                      <span className={`${styles.timelineBarLabel} ${styles.timelineMilestoneBarLabel}`}>{row.label}</span>
                    </span>
                  </span>
                  <span className={styles.timelineMilestoneBarMetaGroup}>
                    <span className={styles.timelineMilestoneBarMeta}>
                      <span
                        ref={milestoneProgressTrackRef}
                        className={styles.timelineMilestoneProgressTrack}
                      >
                        <span
                          className={styles.timelineMilestoneProgressFill}
                          style={{ width: `${row.renderedBar.progressPercent ?? 0}%` }}
                        />
                      </span>
                      <span className={`${styles.timelineBarValue} ${styles.timelineMilestoneBarValue}`}>{row.renderedBar.progressPercent ?? 0}%</span>
                    </span>
                    <span className={`${styles.timelineMilestoneBarDivider} ${styles.timelineMilestoneBarDividerEnd}`} aria-hidden />
                  </span>
                  {canAdjustMilestoneTimeline ? (
                    <span
                      ref={undefined}
                      className={milestoneMoveHandleClassName}
                      style={milestoneMoveHandleStyle}
                      onPointerDown={handleMilestoneMovePointerDown}
                    />
                  ) : null}
                </button>
              </div>
            </div>
            {canAdjustMilestoneTimeline ? (
              <span
                ref={setMilestoneResizeStartHandleNodeRef}
                className={styles.timelineMilestoneResizeStartHandle}
                style={milestoneResizeStartHandleStyle}
                {...milestoneResizeStartAttributes}
                {...milestoneResizeStartListeners}
              />
            ) : null}
            {canAdjustMilestoneTimeline ? (
              <span
                ref={setMilestoneResizeHandleNodeRef}
                className={styles.timelineMilestoneResizeHandle}
                style={milestoneResizeHandleStyle}
                {...milestoneResizeAttributes}
                {...milestoneResizeListeners}
              />
            ) : null}
          </>
        ) : (
          <>
            <div
              className={`${styles.timelineBarDuration} ${
                row.renderedBar.tone === 'completed_summary'
                  ? styles.timelineSummaryBarDuration
                  : styles.timelineTicketBarDuration
              }`}
              style={durationBarStyle}
              aria-hidden
            />
            <div className={styles.timelineBarContentShell} style={contentBarStyle}>
              <div
                ref={isTicketRow ? setTicketDraggableNodeRef : undefined}
                className={`${styles.timelineBarContent} ${
                  row.renderedBar.tone === 'completed_summary'
                    ? styles.timelineSummaryBar
                    : styles.timelineTicketBar
                } ${isTicketRow ? styles.timelineBarContentDraggable : ''}`}
                style={contentBarMinWidthStyle}
                {...(isTicketRow ? ticketAttributes : {})}
                {...(isTicketRow ? ticketListeners : {})}
                onClick={ticketId ? () => onSelectTicket(ticketId) : undefined}
              >
                {row.renderedBar.tone === 'completed_summary' ? (
                  <CheckCircleOutlined
                    className={`${styles.timelineInlineStatusIcon} ${styles.timelineInlineStatusIconSummary}`}
                  />
                ) : (
                  <ShiIconCircleDot
                    className={`${styles.timelineInlineStatusIcon} ${styles.timelineInlineStatusIconTicket}`}
                  />
                )}
                <span className={styles.timelineTaskBarLabel}>{row.label}</span>
              </div>
            </div>
          </>
        )
      ) : null}

      {offscreenState.offscreenFlag === 1 && offscreenState.direction && offscreenAriaLabel ? (
        <button
          type='button'
          className={`${styles.timelineOffscreenJumpButton} ${
            offscreenState.direction === 'left'
              ? styles.timelineOffscreenJumpButtonLeft
              : styles.timelineOffscreenJumpButtonRight
          }`}
          style={offscreenButtonStyle}
          aria-label={offscreenAriaLabel}
          title={offscreenAriaLabel}
          onClick={() => {
            if (offscreenState.source === 'viewport' && offscreenState.direction) {
              onRevealTimelineBar(row, offscreenState.direction);
              return;
            }

            if (
              offscreenState.source === 'date_window'
              && offscreenState.anchorDate
              && offscreenState.direction
            ) {
              onJumpTimelineToDate(offscreenState.anchorDate, {
                rowKey: row.key,
                preferredDirection: offscreenState.direction,
              });
            }
          }}
        >
          {offscreenState.direction === 'left' ? <ArrowLeftOutlined /> : <ArrowRightOutlined />}
        </button>
      ) : null}
    </div>
  );
}

export default function ProjectMilestoneBrowserScreen({
  data,
  actions,
}: ProjectMilestoneBrowserScreenProps) {
  const { token } = theme.useToken();
  const extendedToken = token as typeof token & {
    boxShadowTertiary?: string;
  };
  const [messageApi, contextHolder] = message.useMessage();
  const locale = useLocale();
  const t = useTranslations('repository.projectPage.milestoneBrowser');
  const tMilestoneEdit = useTranslations('repository.projectPage.milestoneEdit');
  const tMilestoneForm = useTranslations('repository.projectPage.milestoneForm');
  const tTicketEdit = useTranslations('repository.projectPage.milestoneTicketEdit');
  const tTicketForm = useTranslations('repository.projectPage.milestoneTicketForm');
  const tCommon = useTranslations('common');
  const tMr = useTranslations('mr');
  const canManageMilestones = Boolean(data.canManage);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreLockRef = useRef(false);
  const [draggingTicket, setDraggingTicket] = useState<TimelineTicketDragPayload | undefined>(undefined);
  const [dropTargetMilestoneId, setDropTargetMilestoneId] = useState<string | undefined>(undefined);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | undefined>(undefined);
  const [isSubmittingMilestoneEdit, setIsSubmittingMilestoneEdit] = useState(false);
  const [isMilestoneEditDirty, setIsMilestoneEditDirty] = useState(false);
  const [isMilestoneLeaveConfirmOpen, setIsMilestoneLeaveConfirmOpen] = useState(false);
  const [editingTicketId, setEditingTicketId] = useState<string | undefined>(undefined);
  const [isSubmittingTicketEdit, setIsSubmittingTicketEdit] = useState(false);
  const [isTicketEditDirty, setIsTicketEditDirty] = useState(false);
  const [isTicketLeaveConfirmOpen, setIsTicketLeaveConfirmOpen] = useState(false);
  const [isTicketDeleteConfirmOpen, setIsTicketDeleteConfirmOpen] = useState(false);
  const [isDeletingTicket, setIsDeletingTicket] = useState(false);
  const [pendingTicketEditNotice, setPendingTicketEditNotice] = useState<PendingTicketEditNotice | undefined>(undefined);
  const [timelineScrollMetrics, setTimelineScrollMetrics] = useState({
    left: 0,
    viewportWidth: 0,
  });
  const [isTodayScrollPending, setIsTodayScrollPending] = useState(false);
  const hasInitialTodayScrollTriggeredRef = useRef(false);
  const [pendingPostJumpReveal, setPendingPostJumpReveal] = useState<TimelinePostJumpReveal | undefined>(undefined);
  const timelineScrollerRef = useRef<HTMLDivElement | null>(null);
  const pendingAutoShiftWindowRef = useRef<PendingAutoShiftWindow | undefined>(undefined);
  const autoShiftLastTriggeredAtRef = useRef<number | undefined>(undefined);
  const autoShiftInFlightRef = useRef(false);
  const autoShiftSuppressedUntilRef = useRef<number>(0);
  const hasTimelineInteractionRef = useRef(false);
  const lastTimelineEdgeDirectionRef = useRef<'prev' | 'next' | undefined>(undefined);
  const wheelEdgeAccumulationRef = useRef({
    prev: 0,
    next: 0,
  });
  const timelineSidebarRowsRef = useRef<HTMLDivElement | null>(null);
  const timelineBodyRef = useRef<HTMLDivElement | null>(null);
  const timelineRowAlignmentRafRef = useRef<number | null>(null);
  const [timelineSidebarRowsOffsetPx, setTimelineSidebarRowsOffsetPx] = useState(0);
  const skipMilestoneSelectionRef = useRef<string | undefined>(undefined);
  const pendingMilestoneLeaveActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const pendingTicketLeaveActionRef = useRef<(() => void | Promise<void>) | null>(null);

  const collapsibleRows = useMemo(
    () => data.timeline.rows.filter((row) => row.kind === 'milestone' && row.collapsible),
    [data.timeline.rows],
  );
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [isTimelineSidebarCollapsed, setIsTimelineSidebarCollapsed] = useState(false);

  useEffect(() => {
    setExpandedMap((current) => {
      const next = { ...current };
      let changed = false;

      for (const row of collapsibleRows) {
        if (!(row.milestoneId in next)) {
          next[row.milestoneId] = row.defaultExpanded ?? true;
          changed = true;
        }
      }

      for (const key of Object.keys(next)) {
        if (!collapsibleRows.some((row) => row.milestoneId === key)) {
          delete next[key];
          changed = true;
        }
      }

      return changed ? next : current;
    });
  }, [collapsibleRows]);

  useEffect(() => {
    const scroller = timelineScrollerRef.current;
    if (!scroller) {
      return;
    }

    let frameId: number | undefined;

    const flushMetrics = () => {
      frameId = undefined;
      setTimelineScrollMetrics((current) => {
        const next = {
          left: scroller.scrollLeft,
          viewportWidth: scroller.clientWidth,
        };

        if (current.left === next.left && current.viewportWidth === next.viewportWidth) {
          return current;
        }

        return next;
      });
    };

    const scheduleMetrics = () => {
      if (typeof window === 'undefined') {
        return;
      }

      if (frameId !== undefined) {
        return;
      }

      frameId = window.requestAnimationFrame(flushMetrics);
    };

    const handleScroll = () => {
      hasTimelineInteractionRef.current = true;
      scheduleMetrics();
    };

    scheduleMetrics();
    scroller.addEventListener('scroll', handleScroll, { passive: true });

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
        scheduleMetrics();
      });
    resizeObserver?.observe(scroller);

    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      resizeObserver?.disconnect();
      if (frameId !== undefined && typeof window !== 'undefined') {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [data.selectedViewMode, isTimelineSidebarCollapsed]);

  const runAction = useCallback(async (runner: () => Promise<void> | void) => {
    try {
      await runner();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('actionFailed');
      messageApi.error(errorMessage);
    }
  }, [messageApi, t]);

  const resetTimelineAutoShiftState = useCallback((suppressMs = 0) => {
    autoShiftSuppressedUntilRef.current = Date.now() + Math.max(0, suppressMs);
    hasTimelineInteractionRef.current = false;
    lastTimelineEdgeDirectionRef.current = undefined;
    wheelEdgeAccumulationRef.current.prev = 0;
    wheelEdgeAccumulationRef.current.next = 0;
    pendingAutoShiftWindowRef.current = undefined;
    autoShiftLastTriggeredAtRef.current = Date.now();
  }, []);

  const requestTimelineAutoShift = useCallback((direction: 'prev' | 'next', restoreScrollLeft: number) => {
    if (Date.now() < autoShiftSuppressedUntilRef.current) {
      return;
    }

    if (autoShiftInFlightRef.current) {
      return;
    }

    const fromWindowStartDate = data.timeline.windowStartDate;
    pendingAutoShiftWindowRef.current = {
      direction,
      fromWindowStartDate,
      restoreScrollLeft,
    };
    autoShiftInFlightRef.current = true;
    autoShiftLastTriggeredAtRef.current = Date.now();

    void runAction(() => actions.onExtendTimelineWindow(direction)).finally(() => {
      autoShiftInFlightRef.current = false;
      if (pendingAutoShiftWindowRef.current?.fromWindowStartDate === fromWindowStartDate) {
        pendingAutoShiftWindowRef.current = undefined;
      }
    });
  }, [
    actions,
    data.timeline.windowStartDate,
    runAction,
  ]);

  const handleTimelineScrollerWheel = useCallback((event: ReactWheelEvent<HTMLDivElement>) => {
    const scroller = timelineScrollerRef.current;
    if (!scroller) {
      return;
    }

    if (Date.now() < autoShiftSuppressedUntilRef.current) {
      wheelEdgeAccumulationRef.current.prev = 0;
      wheelEdgeAccumulationRef.current.next = 0;
      return;
    }

    const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const edgeDirection = resolveAutoShiftTimelineWindowDirectionByEdge({
      scrollLeft: scroller.scrollLeft,
      maxScrollLeft,
      edgeThresholdPx: TIMELINE_AUTO_SHIFT_LEFT_EDGE_THRESHOLD_PX,
    });

    if (!edgeDirection) {
      wheelEdgeAccumulationRef.current.prev = 0;
      wheelEdgeAccumulationRef.current.next = 0;
      return;
    }

    const horizontalDelta = resolveAutoShiftHorizontalWheelDelta({
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      shiftKey: event.shiftKey,
      intentThresholdPx: TIMELINE_AUTO_SHIFT_WHEEL_INTENT_THRESHOLD_PX,
    });

    const isOutwardIntent = edgeDirection === 'prev'
      ? horizontalDelta < -TIMELINE_AUTO_SHIFT_WHEEL_INTENT_THRESHOLD_PX
      : horizontalDelta > TIMELINE_AUTO_SHIFT_WHEEL_INTENT_THRESHOLD_PX;

    if (!isOutwardIntent) {
      wheelEdgeAccumulationRef.current[edgeDirection] = 0;
      return;
    }

    const outwardDeltaPx = edgeDirection === 'prev'
      ? Math.max(0, -horizontalDelta)
      : Math.max(0, horizontalDelta);
    const stepThresholdPx = Math.max(
      TIMELINE_AUTO_SHIFT_WHEEL_STEP_MIN_PX,
      scroller.clientWidth * TIMELINE_AUTO_SHIFT_WHEEL_STEP_RATIO,
    );

    wheelEdgeAccumulationRef.current[edgeDirection] += outwardDeltaPx;
    if (wheelEdgeAccumulationRef.current[edgeDirection] < stepThresholdPx) {
      event.preventDefault();
      hasTimelineInteractionRef.current = true;
      return;
    }

    const direction = resolveAutoShiftTimelineWindowDirection({
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      shiftKey: event.shiftKey,
      scrollLeft: scroller.scrollLeft,
      maxScrollLeft,
      edgeThresholdPx: TIMELINE_AUTO_SHIFT_LEFT_EDGE_THRESHOLD_PX,
      intentThresholdPx: TIMELINE_AUTO_SHIFT_WHEEL_INTENT_THRESHOLD_PX,
      nowMs: Date.now(),
      lastTriggeredAtMs: autoShiftLastTriggeredAtRef.current,
      cooldownMs: TIMELINE_AUTO_SHIFT_COOLDOWN_MS,
    });

    if (!direction) {
      event.preventDefault();
      hasTimelineInteractionRef.current = true;
      return;
    }

    wheelEdgeAccumulationRef.current[direction] = 0;
    event.preventDefault();
    hasTimelineInteractionRef.current = true;
    requestTimelineAutoShift(direction, scroller.scrollLeft);
  }, [requestTimelineAutoShift]);

  useEffect(() => {
    if (!hasTimelineInteractionRef.current || autoShiftInFlightRef.current) {
      return;
    }

    if (Date.now() < autoShiftSuppressedUntilRef.current) {
      return;
    }

    const scroller = timelineScrollerRef.current;
    if (!scroller) {
      return;
    }

    const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const direction = resolveAutoShiftTimelineWindowDirectionOnEdge({
      scrollLeft: scroller.scrollLeft,
      maxScrollLeft,
      edgeThresholdPx: TIMELINE_AUTO_SHIFT_LEFT_EDGE_THRESHOLD_PX,
      nowMs: Date.now(),
      lastTriggeredAtMs: autoShiftLastTriggeredAtRef.current,
      cooldownMs: TIMELINE_AUTO_SHIFT_COOLDOWN_MS,
    });
    const previousEdgeDirection = lastTimelineEdgeDirectionRef.current;
    lastTimelineEdgeDirectionRef.current = direction;

    if (!direction) {
      wheelEdgeAccumulationRef.current.prev = 0;
      wheelEdgeAccumulationRef.current.next = 0;
      return;
    }

    if (previousEdgeDirection !== direction) {
      wheelEdgeAccumulationRef.current[direction] = 0;
      requestTimelineAutoShift(direction, scroller.scrollLeft);
    }
  }, [
    data.timeline.windowStartDate,
    requestTimelineAutoShift,
    timelineScrollMetrics.left,
    timelineScrollMetrics.viewportWidth,
  ]);

  useEffect(() => {
    const pendingAutoShiftWindow = pendingAutoShiftWindowRef.current;
    if (!pendingAutoShiftWindow || pendingAutoShiftWindow.fromWindowStartDate === data.timeline.windowStartDate) {
      return;
    }

    pendingAutoShiftWindowRef.current = undefined;

    if (typeof window === 'undefined') {
      return;
    }

    const scroller = timelineScrollerRef.current;
    if (!scroller) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      const restoredScrollLeft = Math.min(
        maxScrollLeft,
        Math.max(0, pendingAutoShiftWindow.restoreScrollLeft),
      );

      scroller.scrollTo({
        left: restoredScrollLeft,
      });

      setTimelineScrollMetrics((current) => {
        const next = {
          left: scroller.scrollLeft,
          viewportWidth: scroller.clientWidth,
        };

        if (current.left === next.left && current.viewportWidth === next.viewportWidth) {
          return current;
        }

        return next;
      });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [data.timeline.windowStartDate]);

  useEffect(() => {
    if (!pendingTicketEditNotice) {
      return;
    }

    if (pendingTicketEditNotice.type === 'success') {
      messageApi.success(pendingTicketEditNotice.message);
    } else {
      messageApi.error(pendingTicketEditNotice.message);
    }

    setPendingTicketEditNotice(undefined);
  }, [messageApi, pendingTicketEditNotice]);

  const runMilestoneLeaveAction = useCallback((runner: () => void | Promise<void>) => {
    void Promise.resolve(runner()).catch((error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : tMilestoneForm('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [messageApi, tMilestoneForm]);

  const closeMilestoneLeaveConfirm = useCallback(() => {
    pendingMilestoneLeaveActionRef.current = null;
    setIsMilestoneLeaveConfirmOpen(false);
  }, []);

  const confirmMilestoneLeave = useCallback(() => {
    const nextAction = pendingMilestoneLeaveActionRef.current;
    pendingMilestoneLeaveActionRef.current = null;
    setIsMilestoneLeaveConfirmOpen(false);

    if (!nextAction) {
      return;
    }

    runMilestoneLeaveAction(nextAction);
  }, [runMilestoneLeaveAction]);

  const runWithMilestoneLeaveGuard = useCallback((runner: () => void | Promise<void>) => {
    if (editingMilestoneId && isMilestoneEditDirty) {
      pendingMilestoneLeaveActionRef.current = runner;
      setIsMilestoneLeaveConfirmOpen(true);
      return;
    }

    runMilestoneLeaveAction(runner);
  }, [editingMilestoneId, isMilestoneEditDirty, runMilestoneLeaveAction]);

  const runTicketLeaveAction = useCallback((runner: () => void | Promise<void>) => {
    void Promise.resolve(runner()).catch((error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : tTicketForm('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [messageApi, tTicketForm]);

  const closeTicketLeaveConfirm = useCallback(() => {
    pendingTicketLeaveActionRef.current = null;
    setIsTicketLeaveConfirmOpen(false);
  }, []);

  const confirmTicketLeave = useCallback(() => {
    const nextAction = pendingTicketLeaveActionRef.current;
    pendingTicketLeaveActionRef.current = null;
    setIsTicketLeaveConfirmOpen(false);

    if (!nextAction) {
      return;
    }

    runTicketLeaveAction(nextAction);
  }, [runTicketLeaveAction]);

  const runWithTicketLeaveGuard = useCallback((runner: () => void | Promise<void>) => {
    if (editingTicketId && isTicketEditDirty) {
      pendingTicketLeaveActionRef.current = runner;
      setIsTicketLeaveConfirmOpen(true);
      return;
    }

    runTicketLeaveAction(runner);
  }, [editingTicketId, isTicketEditDirty, runTicketLeaveAction]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 180,
        tolerance: 8,
      },
    }),
  );

  useEffect(() => {
    loadMoreLockRef.current = false;
  }, [
    data.listInfinite.hasNextPage,
    data.listInfinite.isLoadMoreError,
    data.listRows.length,
    data.listSearchCriteria,
    data.selectedProjectId,
    data.selectedViewMode,
  ]);

  const shouldAutoLoadMore = data.selectedViewMode === 'list'
    && data.listInfinite.hasNextPage
    && !data.listInfinite.isInitialLoading
    && !data.listInfinite.isFetchingNextPage
    && !data.listInfinite.isLoadMoreError;

  useEffect(() => {
    if (!shouldAutoLoadMore) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observerRoot = findScrollObserverRoot(sentinel);

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;

      if (!entry?.isIntersecting || loadMoreLockRef.current) {
        return;
      }

      loadMoreLockRef.current = true;
      void Promise.resolve(actions.onLoadMore()).catch((error: unknown) => {
        loadMoreLockRef.current = false;
        const errorMessage = error instanceof Error ? error.message : t('actionFailed');
        messageApi.error(errorMessage);
      });
    }, {
      root: observerRoot,
      rootMargin: '220px 0px',
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [actions, messageApi, shouldAutoLoadMore, t]);

  const statusLabelMap = useMemo<Record<ProjectMilestoneListRow['status'], string>>(() => ({
    in_progress: t('status.inProgress'),
    not_started: t('status.notStarted'),
    completed: t('status.completed'),
  }), [t]);
  const resetLabel = tMr('table.filterReset');
  const doneLabel = tMr('table.filterDone');

  const handleListTableChange = useCallback((
    _pagination: TablePaginationConfig,
    filters: Record<string, FilterValue | null>,
  ) => {
    const nextStatuses = toFilterValues(filters, 'status') as ProjectMilestoneListRow['status'][];
    void runAction(() => actions.onChangeListStatusFilters(nextStatuses));
  }, [actions, runAction]);

  const listColumns = useMemo<TableColumnsType<ProjectMilestoneListRow>>(() => {
    return [
      {
        title: <HeaderLabel label={t('columns.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 360,
        render: (_value, row) => (
          <div className={styles.nameCell}>
            <span className={styles.nameText}>{row.name}</span>
          </div>
        ),
      },
      {
        title: <HeaderLabel label={t('columns.startDate')} />,
        dataIndex: 'startDate',
        key: 'startDate',
        width: 140,
      },
      {
        title: <HeaderLabel label={t('columns.endDate')} />,
        dataIndex: 'endDate',
        key: 'endDate',
        width: 140,
      },
      {
        title: <HeaderLabel label={t('columns.status')} />,
        dataIndex: 'status',
        key: 'status',
        width: 120,
        filterDropdown: createTableMultiFilterDropdown({
          options: data.listStatusOptions,
          resetLabel,
          doneLabel,
        }),
        filterIcon: renderTableFilterIcon,
        filteredValue: data.listStatusFilters.length > 0 ? data.listStatusFilters : null,
        filterMultiple: true,
        onFilter: (value, record) => record.status === value,
        render: (value: ProjectMilestoneListRow['status']) => (
          <CommonStatusTag
            tone={getStatusTone(value)}
            label={statusLabelMap[value]}
          />
        ),
      },
      {
        title: <HeaderLabel label={t('columns.ticketCount')} />,
        dataIndex: 'ticketCount',
        key: 'ticketCount',
        width: 120,
      },
      {
        title: <HeaderLabel label={t('columns.progress')} />,
        dataIndex: 'progressPercent',
        key: 'progressPercent',
        width: 180,
        render: (value: number) => <ProgressValue percent={value} />,
      },
    ];
  }, [data.listStatusFilters, data.listStatusOptions, doneLabel, resetLabel, statusLabelMap, t]);

  const visibleTimelineRows = useMemo(() => {
    return data.timeline.rows.filter((row) => {
      if (!row.parentMilestoneId) {
        return true;
      }

      return expandedMap[row.parentMilestoneId] !== false;
    });
  }, [data.timeline.rows, expandedMap]);

  const timelineSidebarWidth = isTimelineSidebarCollapsed ? 0 : 320;
  const baseTimelineDayWidth = getTimelineScaleDayWidth(data.timeline.selectedScale);
  const timelineTotalDays = data.timeline.headerGroups.reduce((sum, group) => sum + group.spanDays, 0);
  const naturalTimelineGridWidth = Math.max(timelineTotalDays * baseTimelineDayWidth, baseTimelineDayWidth);
  const timelineGridWidth = Math.max(naturalTimelineGridWidth, timelineScrollMetrics.viewportWidth);
  const timelineDayWidth = timelineTotalDays > 0 ? timelineGridWidth / timelineTotalDays : baseTimelineDayWidth;
  const timelineTableWidth = timelineGridWidth;

  const timelineGroupsStyle = useMemo(() => ({
    width: `${timelineGridWidth}px`,
  }), [timelineGridWidth]);

  const timelineCellsStyle = useMemo(() => ({
    width: `${timelineGridWidth}px`,
  }), [timelineGridWidth]);

  const intervalBoundaryOffsetsDays = useMemo(() => {
    if (data.timeline.selectedScale === 'month' || data.timeline.headerCells.length <= 1) {
      return undefined;
    }

    let accumulatedDays = 0;
    const offsets: number[] = [];
    data.timeline.headerCells.slice(0, -1).forEach((cell) => {
      accumulatedDays += cell.spanDays;
      offsets.push(accumulatedDays);
    });

    return offsets.length > 0 ? offsets : undefined;
  }, [data.timeline.headerCells, data.timeline.selectedScale]);

  const timelineGridBackgroundStyle = useMemo(() => (
    resolveTimelineGridBackgroundStyle({
      selectedScale: data.timeline.selectedScale,
      baseTimelineDayWidth: timelineDayWidth,
      windowStartDate: data.timeline.windowStartDate,
      intervalBoundaryOffsetsDays,
    })
  ), [data.timeline.selectedScale, data.timeline.windowStartDate, intervalBoundaryOffsetsDays, timelineDayWidth]);

  const renderTimelineSidebarToggleButton = useCallback(() => (
    <Button
      shape='circle'
      className={styles.timelinePanelToggleButton}
      aria-label={isTimelineSidebarCollapsed ? t('expandSidebar') : t('collapseSidebar')}
      onClick={() => {
        setIsTimelineSidebarCollapsed((current) => !current);
      }}
    >
      <ShiIconPanelLeft
        className={`${styles.timelinePanelToggleIcon} ${
          isTimelineSidebarCollapsed ? styles.timelinePanelToggleIconCollapsed : ''
        }`}
      />
    </Button>
  ), [isTimelineSidebarCollapsed, t]);

  const selectedTimelineStatusLabel = useMemo(() => (
    data.timeline.statusOptions.find((option) => option.value === data.timeline.selectedStatus)?.label
      ?? data.timeline.statusOptions[0]?.label
      ?? ''
  ), [data.timeline.selectedStatus, data.timeline.statusOptions]);

  const selectedTimelineScaleLabel = useMemo(() => (
    data.timeline.scaleOptions.find((option) => option.value === data.timeline.selectedScale)?.label
      ?? data.timeline.scaleOptions[0]?.label
      ?? ''
  ), [data.timeline.scaleOptions, data.timeline.selectedScale]);

  const renderTimelineToolbarControls = useCallback(() => (
    <div className={styles.timelineToolbar}>
      <Dropdown
        trigger={['click']}
        menu={{
          items: data.timeline.statusOptions.map((option) => ({
            key: option.value,
            label: option.label,
          })),
          selectable: true,
          selectedKeys: [data.timeline.selectedStatus],
          onClick: ({ key }) => {
            void runAction(() => actions.onChangeTimelineStatus(String(key)));
          },
        }}
      >
        <Button>
          {selectedTimelineStatusLabel}
          <DownOutlined />
        </Button>
      </Dropdown>
      <Dropdown
        trigger={['click']}
        menu={{
          items: data.timeline.scaleOptions.map((option) => ({
            key: option.value,
            label: option.label,
          })),
          selectable: true,
          selectedKeys: [data.timeline.selectedScale],
          onClick: ({ key }) => {
            void runAction(() => actions.onChangeTimelineScale(String(key) as never));
          },
        }}
      >
        <Button>
          {selectedTimelineScaleLabel}
          <DownOutlined />
        </Button>
      </Dropdown>
      <Button
        color='primary'
        variant='outlined'
        onClick={() => {
          resetTimelineAutoShiftState(1200);
          setIsTodayScrollPending(true);
          void runAction(() => actions.onResetTimeline());
        }}
      >
        {data.timeline.todayButtonLabel}
      </Button>
      <div className={styles.timelinePeriodGroup}>
        <Button
          color='default'
          variant='outlined'
          icon={<LeftOutlined />}
          aria-label={data.timeline.previousButtonLabel}
          onClick={() => {
            void runAction(() => actions.onShiftTimeline('prev'));
          }}
        />
        <Button
          color='default'
          variant='outlined'
          icon={<RightOutlined />}
          aria-label={data.timeline.nextButtonLabel}
          onClick={() => {
            void runAction(() => actions.onShiftTimeline('next'));
          }}
        />
      </div>
    </div>
  ), [
    actions,
    data.timeline.nextButtonLabel,
    data.timeline.previousButtonLabel,
    data.timeline.scaleOptions,
    data.timeline.selectedScale,
    data.timeline.selectedStatus,
    data.timeline.statusOptions,
    data.timeline.todayButtonLabel,
    resetTimelineAutoShiftState,
    runAction,
    selectedTimelineScaleLabel,
    selectedTimelineStatusLabel,
  ]);

  const todayLineLeft = typeof data.timeline.todayOffsetPercent === 'number'
    ? (timelineGridWidth * data.timeline.todayOffsetPercent) / 100
    : undefined;
  const todayTooltipTitle = useMemo(() => (
    formatMilestoneTimelineTodayLabel(new Date(), locale, data.timeline.todayButtonLabel)
  ), [data.timeline.todayButtonLabel, locale]);

  useEffect(() => {
    if (data.selectedViewMode !== 'timeline' || hasInitialTodayScrollTriggeredRef.current) {
      return;
    }

    hasInitialTodayScrollTriggeredRef.current = true;
    setIsTodayScrollPending(true);
  }, [data.selectedViewMode]);

  useEffect(() => {
    if (!isTodayScrollPending) {
      return;
    }

    if (typeof todayLineLeft !== 'number') {
      setIsTodayScrollPending(false);
      return;
    }

    if (typeof window === 'undefined') {
      return;
    }

    const scroller = timelineScrollerRef.current;
    if (!scroller) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      const centeredTodayLeft = todayLineLeft - (scroller.clientWidth / 2);
      const targetLeft = Math.min(maxScrollLeft, Math.max(0, centeredTodayLeft));
      scroller.scrollTo({ left: targetLeft });
      setIsTodayScrollPending(false);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [data.timeline.windowStartDate, isTodayScrollPending, todayLineLeft]);

  const isDarkTheme = token.colorBgBase === (darkFigmaTokens as FigmaPaletteTheme).token.colorBgBase;
  const figmaTheme = (isDarkTheme ? darkFigmaTokens : lightFigmaTokens) as FigmaPaletteTheme;
  const drawerComponentTokens = figmaTheme.components?.Drawer;
  const timelineRowHeight = Number(token.controlHeight) + Number(token.marginXXS);
  const milestoneBarHeight = Number(token.controlHeight) - Number(token.marginXXS);
  const milestoneLineHeight = Math.round(Number(token.fontSizeSM) * Number(token.lineHeightSM));
  const taskLineHeight = Math.round(Number(token.fontSize) * Number(token.lineHeight));

  const rootStyle = useMemo(() => ({
    '--milestone-font-family': 'var(--font-family)',
    '--milestone-sidebar-width': `${timelineSidebarWidth}px`,
    '--milestone-item-radius': `${token.borderRadius}px`,
    '--milestone-top-section-row-gap': `${token.marginXL}px`,
    '--milestone-toolbar-height': `${Number(token.controlHeight) + (Number(token.marginXS) * 2)}px`,
    '--milestone-toolbar-padding-block': `${token.marginXS}px`,
    '--milestone-toolbar-padding-inline-start': `${token.padding}px`,
    '--milestone-toolbar-padding-inline-end': '0px',
    '--milestone-row-height': `${timelineRowHeight}px`,
    '--milestone-milestone-bar-height': `${milestoneBarHeight}px`,
    '--milestone-milestone-bar-padding-inline': `${token.paddingSM}px`,
    '--milestone-milestone-bar-padding-inline-compact': `${token.paddingXS}px`,
    '--milestone-milestone-font-size': `${token.fontSizeSM}px`,
    '--milestone-milestone-icon-size': `${token.fontSizeLG}px`,
    '--milestone-milestone-line-height': `${milestoneLineHeight}px`,
    '--milestone-milestone-divider-height': `${token.fontSizeSM}px`,
    '--milestone-milestone-divider-width': `${token.lineWidth}px`,
    '--milestone-task-font-size': `${token.fontSize}px`,
    '--milestone-task-line-height': `${taskLineHeight}px`,
    '--milestone-task-icon-size': `${token.fontSizeLG}px`,
    '--milestone-font-weight-strong': `${token.fontWeightStrong}`,
    '--milestone-gap-compact': `${token.paddingXXS}px`,
    '--milestone-border-color': token.colorBorderSecondary,
    '--milestone-border-strong': token.colorBorder,
    '--milestone-panel-bg': token.colorBgContainer,
    '--milestone-drawer-bg':
      drawerComponentTokens?.colorBgElevated ?? token.colorBgElevated ?? token.colorBgContainer,
    '--milestone-sidebar-bg': token.colorBgBase,
    '--milestone-panel-subtle-bg': token.colorFillAlter,
    '--milestone-header-bg': token.colorFillSecondary,
    '--milestone-badge-bg': token.colorFill,
    '--milestone-row-hover-bg': token.colorFillQuaternary,
    '--milestone-grid-bg': token.colorBgLayout,
    '--milestone-grid-line': token.colorBorderSecondary,
    '--milestone-grid-sunday': token.colorError,
    '--milestone-grid-saturday': getPaletteTokenValue('blue.6', isDarkTheme),
    '--milestone-grid-today': token.colorError,
    '--milestone-today-label-text': token.colorTextLightSolid,
    '--milestone-timeline-bar-bg': token.colorPrimaryBorder,
    '--milestone-timeline-bar-fill': token.colorPrimary,
    '--milestone-primary-icon': token.colorPrimary,
    '--milestone-timeline-bar-divider': getPaletteTokenValue('blue.5', isDarkTheme),
    '--milestone-timeline-bar-progress-track': token.colorFillSecondary,
    '--milestone-timeline-bar-text': token.colorText,
    '--milestone-timeline-ticket-bg': token.colorFill,
    '--milestone-timeline-completed-bg': token.colorFill,
    '--milestone-sidebar-ticket-icon': getPaletteTokenValue('purple.6', isDarkTheme),
    '--milestone-ticket-purple': getPaletteTokenValue('purple.6', isDarkTheme),
    '--milestone-ticket-blue': token.colorPrimaryText,
    '--milestone-text-secondary': token.colorTextSecondary,
    '--milestone-text-tertiary': token.colorTextTertiary,
    '--milestone-sidebar-separator-shadow': extendedToken.boxShadowTertiary ?? 'none',
  } as CSSProperties), [
    drawerComponentTokens?.colorBgElevated,
    extendedToken.boxShadowTertiary,
    isDarkTheme,
    milestoneBarHeight,
    milestoneLineHeight,
    taskLineHeight,
    timelineRowHeight,
    timelineSidebarWidth,
    token,
  ]);

  const timelineRowsWithRenderBar = useMemo(() => {
    return buildTimelineRenderedRows({
      rows: visibleTimelineRows,
      timelineGridWidth,
    });
  }, [timelineGridWidth, visibleTimelineRows]);
  const timelinePlaceholderRowCount = useMemo(() => {
    if (timelineRowsWithRenderBar.length === 0) {
      return 0;
    }

    return Math.max(0, TIMELINE_MIN_VISIBLE_ROWS - timelineRowsWithRenderBar.length);
  }, [timelineRowsWithRenderBar.length]);

  const syncTimelineRowAlignment = useCallback(() => {
    if (isTimelineSidebarCollapsed) {
      setTimelineSidebarRowsOffsetPx((previous) => (previous === 0 ? previous : 0));
      return;
    }

    const sidebarRowsElement = timelineSidebarRowsRef.current;
    const timelineBodyElement = timelineBodyRef.current;

    if (!sidebarRowsElement || !timelineBodyElement) {
      setTimelineSidebarRowsOffsetPx((previous) => (previous === 0 ? previous : 0));
      return;
    }

    const sidebarFirstRow = sidebarRowsElement.querySelector<HTMLElement>(`.${styles.timelineSidebarRow}`);
    const bodyFirstRow = timelineBodyElement.querySelector<HTMLElement>(`.${styles.timelineBodyRow}`);

    if (!sidebarFirstRow || !bodyFirstRow) {
      setTimelineSidebarRowsOffsetPx((previous) => (previous === 0 ? previous : 0));
      return;
    }

    const sidebarTop = sidebarFirstRow.getBoundingClientRect().top;
    const bodyTop = bodyFirstRow.getBoundingClientRect().top;
    const measuredOffset = bodyTop - sidebarTop;

    if (!Number.isFinite(measuredOffset)) {
      return;
    }

    setTimelineSidebarRowsOffsetPx((previous) => {
      const next = Number((previous + measuredOffset).toFixed(3));

      if (Math.abs(next) < 0.05) {
        return previous === 0 ? previous : 0;
      }

      if (Math.abs(next - previous) < 0.05) {
        return previous;
      }

      return Math.min(32, Math.max(-32, next));
    });
  }, [isTimelineSidebarCollapsed]);

  const requestTimelineRowAlignmentSync = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (timelineRowAlignmentRafRef.current !== null) {
      window.cancelAnimationFrame(timelineRowAlignmentRafRef.current);
    }

    timelineRowAlignmentRafRef.current = window.requestAnimationFrame(() => {
      timelineRowAlignmentRafRef.current = null;
      syncTimelineRowAlignment();
    });
  }, [syncTimelineRowAlignment]);

  useEffect(() => {
    requestTimelineRowAlignmentSync();
  }, [requestTimelineRowAlignmentSync, timelineRowsWithRenderBar.length]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const sidebarRowsElement = timelineSidebarRowsRef.current;
    const timelineBodyElement = timelineBodyRef.current;
    if (!sidebarRowsElement || !timelineBodyElement) {
      return;
    }

    requestTimelineRowAlignmentSync();

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
        requestTimelineRowAlignmentSync();
      });
    resizeObserver?.observe(sidebarRowsElement);
    resizeObserver?.observe(timelineBodyElement);

    window.addEventListener('resize', requestTimelineRowAlignmentSync, { passive: true });

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', requestTimelineRowAlignmentSync);
      if (timelineRowAlignmentRafRef.current !== null) {
        window.cancelAnimationFrame(timelineRowAlignmentRafRef.current);
        timelineRowAlignmentRafRef.current = null;
      }
    };
  }, [
    isTimelineSidebarCollapsed,
    requestTimelineRowAlignmentSync,
    timelineRowsWithRenderBar.length,
  ]);

  const handleSelectMilestone = useCallback((milestoneId: string) => {
    const selectMilestone = () => {
      if (skipMilestoneSelectionRef.current === milestoneId) {
        skipMilestoneSelectionRef.current = undefined;
        return;
      }

      return runAction(() => actions.onSelectMilestone(milestoneId));
    };

    if (editingMilestoneId && milestoneId !== data.detailPanel?.milestoneId) {
      runWithMilestoneLeaveGuard(selectMilestone);
      return;
    }

    if (editingTicketId) {
      runWithTicketLeaveGuard(selectMilestone);
      return;
    }

    runMilestoneLeaveAction(selectMilestone);
  }, [
    actions,
    data.detailPanel?.milestoneId,
    editingMilestoneId,
    editingTicketId,
    runAction,
    runMilestoneLeaveAction,
    runWithMilestoneLeaveGuard,
    runWithTicketLeaveGuard,
  ]);

  const handleOpenMilestonePage = useCallback((milestoneId: string) => {
    const openMilestonePage = () => runAction(() => actions.onOpenMilestonePage(milestoneId));

    if (editingMilestoneId) {
      runWithMilestoneLeaveGuard(openMilestonePage);
      return;
    }

    if (editingTicketId) {
      runWithTicketLeaveGuard(openMilestonePage);
      return;
    }

    runTicketLeaveAction(openMilestonePage);
  }, [
    actions,
    editingMilestoneId,
    editingTicketId,
    runAction,
    runTicketLeaveAction,
    runWithMilestoneLeaveGuard,
    runWithTicketLeaveGuard,
  ]);

  const handleJumpTimelineToDate = useCallback((
    targetDate: string,
    context?: {
      rowKey: string;
      preferredDirection: 'left' | 'right';
    },
  ) => {
    resetTimelineAutoShiftState(800);
    if (context) {
      setPendingPostJumpReveal({
        rowKey: context.rowKey,
        preferredDirection: context.preferredDirection,
        remainingChecks: TIMELINE_POST_JUMP_REVEAL_MAX_CHECKS,
      });
    } else {
      setPendingPostJumpReveal(undefined);
    }

    void runAction(() => actions.onJumpTimelineToDate(targetDate));
  }, [actions, resetTimelineAutoShiftState, runAction]);

  const handleCommitMilestoneMove = useCallback((payload: {
    milestoneId: string;
    startDate: string;
    endDate: string;
    dayOffset: number;
  }) => {
    if (payload.dayOffset === 0) {
      return;
    }

    const nextRange = shiftMilestoneTimelineDateRange(
      payload.startDate,
      payload.endDate,
      payload.dayOffset,
    );

    skipMilestoneSelectionRef.current = payload.milestoneId;
    globalThis.setTimeout(() => {
      if (skipMilestoneSelectionRef.current === payload.milestoneId) {
        skipMilestoneSelectionRef.current = undefined;
      }
    }, 0);

    void runAction(() => (
      actions.onMoveTimelineMilestone(payload.milestoneId, nextRange.startDate, nextRange.endDate)
    ));
  }, [actions, runAction]);

  const handleRevealTimelineBar = useCallback((row: TimelineRenderedRow, direction: 'left' | 'right') => {
    const scroller = timelineScrollerRef.current;
    if (!scroller || !row.renderedBar) {
      return;
    }

    const padding = 24;
    const renderedBarWidthPx = Math.max(
      row.renderedBar.renderedWidthPx,
      row.renderedBar.renderedContentWidthPx,
    );
    const renderedBarLeftPx = row.renderedBar.renderedLeftPx;
    const renderedBarRightPx = renderedBarLeftPx + renderedBarWidthPx;
    const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const targetLeft = direction === 'left'
      ? renderedBarLeftPx - padding
      : Math.max(
        renderedBarRightPx - scroller.clientWidth + padding,
        renderedBarLeftPx - padding,
      );
    const clampedTargetLeft = Math.min(maxScrollLeft, Math.max(0, targetLeft));

    scroller.scrollTo({
      left: clampedTargetLeft,
      behavior: 'smooth',
    });
  }, []);

  useEffect(() => {
    if (!pendingPostJumpReveal) {
      return;
    }

    const scroller = timelineScrollerRef.current;
    if (!scroller) {
      setPendingPostJumpReveal(undefined);
      return;
    }

    const targetRow = timelineRowsWithRenderBar.find((row) => row.key === pendingPostJumpReveal.rowKey);
    if (!targetRow?.renderedBar) {
      if (pendingPostJumpReveal.remainingChecks <= 0 || typeof window === 'undefined') {
        setPendingPostJumpReveal(undefined);
        return;
      }

      const timerId = window.setTimeout(() => {
        setPendingPostJumpReveal((current) => {
          if (!current || current.rowKey !== pendingPostJumpReveal.rowKey) {
            return current;
          }

          if (current.remainingChecks <= 1) {
            return undefined;
          }

          return {
            ...current,
            remainingChecks: current.remainingChecks - 1,
          };
        });
      }, TIMELINE_POST_JUMP_REVEAL_CHECK_INTERVAL_MS);

      return () => {
        window.clearTimeout(timerId);
      };
    }

    const padding = 24;
    const renderedBarWidthPx = Math.max(
      targetRow.renderedBar.renderedWidthPx,
      targetRow.renderedBar.renderedContentWidthPx,
    );
    const renderedBarLeftPx = targetRow.renderedBar.renderedLeftPx;
    const renderedBarRightPx = renderedBarLeftPx + renderedBarWidthPx;
    const viewportLeftPx = scroller.scrollLeft;
    const viewportRightPx = viewportLeftPx + scroller.clientWidth;
    const isFullyVisible = (
      renderedBarLeftPx >= viewportLeftPx + padding
      && renderedBarRightPx <= viewportRightPx - padding
    );

    if (!isFullyVisible) {
      const direction = renderedBarLeftPx < viewportLeftPx + padding
        ? 'left'
        : renderedBarRightPx > viewportRightPx - padding
          ? 'right'
          : pendingPostJumpReveal.preferredDirection;
      handleRevealTimelineBar(targetRow, direction);
    }

    setPendingPostJumpReveal(undefined);
  }, [
    handleRevealTimelineBar,
    pendingPostJumpReveal,
    timelineRowsWithRenderBar,
  ]);

  const resolveDropMilestoneId = useCallback((event: DragOverEvent | DragEndEvent) => {
    const dropPayload = resolveTimelineMilestoneDropPayload(event.over?.data.current);
    if (!dropPayload) {
      return undefined;
    }

    if (draggingTicket?.milestoneId === dropPayload.milestoneId) {
      return undefined;
    }

    return dropPayload.milestoneId;
  }, [draggingTicket?.milestoneId]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const payload = resolveTimelineTicketDragPayload(event.active.data.current);
    setDraggingTicket(payload);
    setDropTargetMilestoneId(undefined);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    if (!draggingTicket) {
      setDropTargetMilestoneId(undefined);
      return;
    }

    setDropTargetMilestoneId(resolveDropMilestoneId(event));
  }, [draggingTicket, resolveDropMilestoneId]);

  const resetDragState = useCallback(() => {
    setDraggingTicket(undefined);
    setDropTargetMilestoneId(undefined);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const activeDragId = String(event.active.id);
    const isMilestoneResizeStartDrag = activeDragId.startsWith(TIMELINE_MILESTONE_RESIZE_START_PREFIX);
    const isMilestoneResizeEndDrag = activeDragId.startsWith(TIMELINE_MILESTONE_RESIZE_END_PREFIX);
    const isMilestoneMoveDrag = activeDragId.startsWith(TIMELINE_MILESTONE_DRAG_PREFIX);

    if (isMilestoneResizeStartDrag) {
      const milestoneResizeStartPayload = resolveTimelineMilestoneResizeStartPayload(event.active.data.current);
      if (!milestoneResizeStartPayload) {
        resetDragState();
        return;
      }

      const dayOffset = getMilestoneTimelineDayOffset(event.delta.x, timelineDayWidth);

      resetDragState();

      if (dayOffset === 0) {
        return;
      }

      const milestoneResizeStartRange = resizeMilestoneTimelineStartDate(
        milestoneResizeStartPayload.startDate,
        milestoneResizeStartPayload.endDate,
        dayOffset,
      );

      skipMilestoneSelectionRef.current = milestoneResizeStartPayload.milestoneId;
      globalThis.setTimeout(() => {
        if (skipMilestoneSelectionRef.current === milestoneResizeStartPayload.milestoneId) {
          skipMilestoneSelectionRef.current = undefined;
        }
      }, 0);

      void runAction(() => (
        actions.onMoveTimelineMilestone(
          milestoneResizeStartPayload.milestoneId,
          milestoneResizeStartRange.startDate,
          milestoneResizeStartRange.endDate,
        )
      ));
      return;
    }

    if (isMilestoneResizeEndDrag) {
      const milestoneResizePayload = resolveTimelineMilestoneResizeEndPayload(event.active.data.current);
      if (!milestoneResizePayload) {
        resetDragState();
        return;
      }

      const dayOffset = getMilestoneTimelineDayOffset(event.delta.x, timelineDayWidth);

      resetDragState();

      if (dayOffset === 0) {
        return;
      }

      const milestoneResizeRange = resizeMilestoneTimelineEndDate(
        milestoneResizePayload.startDate,
        milestoneResizePayload.endDate,
        dayOffset,
      );

      skipMilestoneSelectionRef.current = milestoneResizePayload.milestoneId;
      globalThis.setTimeout(() => {
        if (skipMilestoneSelectionRef.current === milestoneResizePayload.milestoneId) {
          skipMilestoneSelectionRef.current = undefined;
        }
      }, 0);

      void runAction(() => (
        actions.onMoveTimelineMilestone(
          milestoneResizePayload.milestoneId,
          milestoneResizeRange.startDate,
          milestoneResizeRange.endDate,
        )
      ));
      return;
    }

    if (isMilestoneMoveDrag) {
      const milestonePayload = resolveTimelineMilestoneDragPayload(event.active.data.current);
      if (!milestonePayload) {
        resetDragState();
        return;
      }

      const dayOffset = getMilestoneTimelineDayOffset(event.delta.x, timelineDayWidth);

      resetDragState();

      if (dayOffset === 0) {
        return;
      }

      const nextRange = shiftMilestoneTimelineDateRange(
        milestonePayload.startDate,
        milestonePayload.endDate,
        dayOffset,
      );

      skipMilestoneSelectionRef.current = milestonePayload.milestoneId;
      globalThis.setTimeout(() => {
        if (skipMilestoneSelectionRef.current === milestonePayload.milestoneId) {
          skipMilestoneSelectionRef.current = undefined;
        }
      }, 0);

      void runAction(() => (
        actions.onMoveTimelineMilestone(milestonePayload.milestoneId, nextRange.startDate, nextRange.endDate)
      ));
      return;
    }

    const activePayload = resolveTimelineTicketDragPayload(event.active.data.current);
    const targetMilestoneId = resolveDropMilestoneId(event);

    resetDragState();

    if (!activePayload || !targetMilestoneId) {
      return;
    }

    void runAction(() => actions.onMoveTimelineTicket(activePayload.ticketId, targetMilestoneId));
  }, [actions, resetDragState, resolveDropMilestoneId, runAction, timelineDayWidth]);

  const toggleMilestone = useCallback((row: ProjectMilestoneTimelineRow) => {
    if (!row.collapsible) {
      return;
    }

    setExpandedMap((current) => ({
      ...current,
      [row.milestoneId]: !(current[row.milestoneId] ?? row.defaultExpanded ?? true),
    }));
  }, []);

  const handleCloseDetailPanel = useCallback(() => {
    runWithMilestoneLeaveGuard(async () => {
      setEditingMilestoneId(undefined);
      setIsSubmittingMilestoneEdit(false);
      setIsMilestoneEditDirty(false);
      await actions.onCloseMilestonePanel();
    });
  }, [actions, runWithMilestoneLeaveGuard]);

  const handleEditMilestone = useCallback((milestoneId: string) => {
    void runAction(async () => {
      await actions.onEditMilestone(milestoneId);
      setEditingMilestoneId(milestoneId);
    });
  }, [actions, runAction]);

  const handleCancelMilestoneEdit = useCallback(() => {
    runWithMilestoneLeaveGuard(() => {
      setEditingMilestoneId(undefined);
      setIsMilestoneEditDirty(false);
    });
  }, [runWithMilestoneLeaveGuard]);

  const handleSubmitMilestoneEdit = useCallback(async (values: ProjectMilestoneFormValues) => {
    if (!data.detailPanel) {
      return;
    }

    setIsSubmittingMilestoneEdit(true);
    try {
      await actions.onSubmitMilestonePanelEdit(data.detailPanel.milestoneId, values);
      messageApi.success(tMilestoneEdit('messages.submitSuccess'));
      setEditingMilestoneId(undefined);
      setIsMilestoneEditDirty(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('actionFailed');
      messageApi.error(errorMessage);
    } finally {
      setIsSubmittingMilestoneEdit(false);
    }
  }, [actions, data.detailPanel, messageApi, t, tMilestoneEdit]);

  const handleQuickUpdateMilestoneDetailTicket = useCallback(async (
    ticketId: string,
    values: Pick<ProjectMilestoneTicketFormValues, 'progressStatus' | 'priority'>,
  ) => {
    await runAction(async () => {
      await actions.onQuickUpdateMilestoneDetailTicket(ticketId, values);
    });
  }, [actions, runAction]);

  const handleSelectTicket = useCallback((ticketId: string) => {
    const selectTicket = () => runAction(() => actions.onSelectTicket(ticketId));

    if (editingMilestoneId) {
      runWithMilestoneLeaveGuard(selectTicket);
      return;
    }

    if (editingTicketId && ticketId !== data.ticketDetailPanel?.ticketId) {
      runWithTicketLeaveGuard(selectTicket);
      return;
    }

    runTicketLeaveAction(selectTicket);
  }, [
    actions,
    data.ticketDetailPanel?.ticketId,
    editingMilestoneId,
    editingTicketId,
    runAction,
    runTicketLeaveAction,
    runWithMilestoneLeaveGuard,
    runWithTicketLeaveGuard,
  ]);

  const handleCloseTicketPanel = useCallback(() => {
    runWithTicketLeaveGuard(async () => {
      setEditingTicketId(undefined);
      setIsSubmittingTicketEdit(false);
      setIsTicketEditDirty(false);
      await actions.onCloseTicketPanel();
    });
  }, [actions, runWithTicketLeaveGuard]);

  const handleEditTicket = useCallback((ticketId: string) => {
    void runAction(async () => {
      await actions.onEditTicket(ticketId);
      setEditingTicketId(ticketId);
    });
  }, [actions, runAction]);

  const handleCancelTicketEdit = useCallback(() => {
    runWithTicketLeaveGuard(() => {
      setEditingTicketId(undefined);
      setIsTicketEditDirty(false);
    });
  }, [runWithTicketLeaveGuard]);

  const handleSubmitTicketEdit = useCallback(async (values: ProjectMilestoneTicketFormValues) => {
    if (!data.ticketDetailPanel) {
      return;
    }

    setIsSubmittingTicketEdit(true);
    try {
      await actions.onSubmitTicketPanelEdit(data.ticketDetailPanel.ticketId, values);
      setPendingTicketEditNotice({
        type: 'success',
        message: tTicketEdit('messages.submitSuccess'),
      });
      setEditingTicketId(undefined);
      setIsTicketEditDirty(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('actionFailed');
      setPendingTicketEditNotice({
        type: 'error',
        message: errorMessage,
      });
    } finally {
      setIsSubmittingTicketEdit(false);
    }
  }, [actions, data.ticketDetailPanel, t, tTicketEdit]);

  const handleRequestTicketDelete = useCallback(() => {
    setIsTicketDeleteConfirmOpen(true);
  }, []);

  const handleCancelTicketDelete = useCallback(() => {
    if (isDeletingTicket) {
      return;
    }
    setIsTicketDeleteConfirmOpen(false);
  }, [isDeletingTicket]);

  const handleConfirmTicketDelete = useCallback(async () => {
    if (!data.ticketDetailPanel) {
      return;
    }

    setIsDeletingTicket(true);
    try {
      await actions.onDeleteTicketPanel(data.ticketDetailPanel.ticketId);
      messageApi.success(t('ticketDetail.messages.deleteSuccess'));
      setEditingTicketId(undefined);
      setIsTicketEditDirty(false);
      setIsTicketDeleteConfirmOpen(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('ticketDetail.messages.deleteFailed');
      messageApi.error(errorMessage);
    } finally {
      setIsDeletingTicket(false);
    }
  }, [actions, data.ticketDetailPanel, messageApi, t]);

  useEffect(() => {
    if (!data.detailPanel) {
      setEditingMilestoneId(undefined);
      setIsSubmittingMilestoneEdit(false);
      setIsMilestoneEditDirty(false);
      return;
    }

    if (editingMilestoneId && editingMilestoneId !== data.detailPanel.milestoneId) {
      setEditingMilestoneId(undefined);
      setIsSubmittingMilestoneEdit(false);
      setIsMilestoneEditDirty(false);
    }
  }, [data.detailPanel, editingMilestoneId]);

  useEffect(() => {
    if (!data.ticketDetailPanel) {
      setEditingTicketId(undefined);
      setIsSubmittingTicketEdit(false);
      setIsTicketEditDirty(false);
      setIsTicketDeleteConfirmOpen(false);
      setIsDeletingTicket(false);
      return;
    }

    if (editingTicketId && editingTicketId !== data.ticketDetailPanel.ticketId) {
      setEditingTicketId(undefined);
      setIsSubmittingTicketEdit(false);
      setIsTicketEditDirty(false);
    }
  }, [data.ticketDetailPanel, editingTicketId]);

  if (data.errorMessage) {
    return (
      <div className={styles.screen} style={rootStyle}>
        {contextHolder}
        <div className={`${styles.contentArea} content-1604-fixed`}>
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
          <Result
            status='error'
            title={t('loadFailed')}
            subTitle={data.errorMessage}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.screen} style={rootStyle}>
      {contextHolder}
      <div className={`${styles.contentArea} content-1604-fixed`}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />

        <div className={styles.topSection}>
          <div className={styles.topSectionMain}>
            <Title level={2} className={styles.pageTitle}>{data.title}</Title>
            <Select
              value={data.selectedProjectId}
              className={styles.projectSelect}
              options={data.projectOptions}
              placeholder={tMilestoneForm('placeholders.project')}
              onChange={(value) => {
                void runAction(() => actions.onSelectProject(value));
              }}
            />
          </div>

          <div className={styles.headerActions}>
            <div className={styles.createActionSlot}>
              {canManageMilestones ? (
                <Button
                  type='primary'
                  icon={<PlusOutlined />}
                  onClick={() => {
                    void runAction(() => actions.onCreateMilestone());
                  }}
                >
                  {data.createButtonLabel}
                </Button>
              ) : null}
            </div>

            <Radio.Group
              value={data.selectedViewMode}
              optionType='button'
              buttonStyle='solid'
              onChange={(event) => {
                const nextViewMode = event.target.value as ProjectMilestoneBrowserScreenData['selectedViewMode'];
                void runAction(() => actions.onChangeViewMode(nextViewMode as never));
              }}
            >
              {data.viewModeOptions.map((option) => (
                <Radio.Button key={option.value} value={option.value}>
                  {option.label}
                </Radio.Button>
              ))}
            </Radio.Group>
          </div>
        </div>

        {data.selectedViewMode === 'list' ? (
          <section className={styles.listSection}>
            <div className={styles.sectionTitleRow}>
              <Title level={4} className={styles.sectionTitle}>
                {data.activeProjectTitle ?? t('emptyProjectTitle')}
              </Title>

              <div className={styles.listToolbar}>
                <div className={styles.listSearchInput}>
                  <ProjectMilestoneListSearchBuilder
                    placeholder={data.listSearchPlaceholder}
                    criteria={data.listSearchCriteria}
                    suggestions={data.listSearchSuggestions}
                    searchAriaLabel={tCommon('search')}
                    onSubmit={(criteria) => {
                      void runAction(() => actions.onSearchList(criteria));
                    }}
                  />
                </div>
                <Button
                  icon={<ExportOutlined />}
                  onClick={() => {
                    void runAction(() => actions.onExportCsv());
                  }}
                >
                  {data.exportButtonLabel}
                </Button>
              </div>
            </div>

            <div className={styles.tableCard}>
              <Table<ProjectMilestoneListRow>
                rowKey='key'
                columns={listColumns}
                dataSource={data.listRows}
                pagination={false}
                onChange={handleListTableChange}
                onRow={(row) => ({
                  className: styles.clickableRow,
                  onClick: () => {
                    handleOpenMilestonePage(row.milestoneId);
                  },
                })}
                locale={{
                  emptyText: (
                    <Empty image={(<RepositoryEmptyStateImage />)} description={data.emptyDescription} />
                  ),
                }}
                className={styles.table}
              />

              {data.listInfinite.isFetchingNextPage ? (
                <div className={styles.loadMoreState}>
                  <Text type='secondary'>{tCommon('loading')}</Text>
                </div>
              ) : null}
              <div ref={sentinelRef} className={styles.loadMoreSentinel} />
            </div>
          </section>
        ) : (
          <section className={styles.timelineSection}>
            <div className={styles.timelineCard}>
              <div className={`${styles.timelineCardTopRow} ${
                isTimelineSidebarCollapsed ? styles.timelineCardTopRowCollapsed : ''
              }`}>
                {isTimelineSidebarCollapsed ? (
                  <div className={styles.timelineToolbarHeaderCollapsed}>
                    <div className={styles.timelineToolbarTitleCluster}>
                      <Title level={4} className={styles.timelinePanelTitle}>
                        {data.timeline.projectTitle}
                      </Title>
                      {renderTimelineSidebarToggleButton()}
                    </div>

                    {renderTimelineToolbarControls()}
                  </div>
                ) : (
                  <Fragment>
                    <div className={styles.timelinePanelHeader}>
                      <Title level={4} className={styles.timelinePanelTitle}>
                        {data.timeline.projectTitle}
                      </Title>

                      {renderTimelineSidebarToggleButton()}
                    </div>

                    <div className={styles.timelineToolbarHeader}>
                      {renderTimelineToolbarControls()}
                    </div>
                  </Fragment>
                )}
              </div>

              <div className={`${styles.timelineSplitBody} ${
                isTimelineSidebarCollapsed ? styles.timelineSplitBodyCollapsed : ''
              }`}>
                {!isTimelineSidebarCollapsed ? (
                  <div className={styles.timelineSidebarPane}>
                    <div className={styles.timelineHeaderSidebar}>
                      <div className={styles.timelineHeaderSidebarInner}>
                        <div className={styles.timelineSearchInput}>
                          <ProjectMilestoneListSearchBuilder
                            placeholder={data.timeline.searchPlaceholder}
                            criteria={data.timeline.searchCriteria}
                            suggestions={data.listSearchSuggestions}
                            searchAriaLabel={tCommon('search')}
                            onSubmit={(criteria) => {
                              void runAction(() => actions.onSearchTimeline(criteria));
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {visibleTimelineRows.length === 0 ? (
                      <div className={styles.timelineSidebarEmpty} />
                    ) : (
                      <div
                        ref={timelineSidebarRowsRef}
                        className={styles.timelineSidebarRows}
                        style={{
                          transform: `translateY(${timelineSidebarRowsOffsetPx}px)`,
                        }}
                      >
                        {timelineRowsWithRenderBar.map((row) => (
                          <TimelineSidebarRow
                            key={row.key}
                            row={row}
                            isExpanded={expandedMap[row.milestoneId] ?? row.defaultExpanded ?? true}
                            isDropTarget={row.kind === 'milestone' && dropTargetMilestoneId === row.milestoneId}
                            collapseRowLabel={t('collapseRow')}
                            expandRowLabel={t('expandRow')}
                            onToggleMilestone={toggleMilestone}
                            onSelectMilestone={handleSelectMilestone}
                            onSelectTicket={handleSelectTicket}
                          />
                        ))}
                        {Array.from({ length: timelinePlaceholderRowCount }).map((_, index) => (
                          <div
                            key={`timeline-sidebar-placeholder-${String(index)}`}
                            className={`${styles.timelineSidebarRow} ${styles.timelinePlaceholderRow}`}
                            aria-hidden
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}

                <div
                  ref={timelineScrollerRef}
                  className={styles.timelineScroller}
                  onWheel={handleTimelineScrollerWheel}
                >
                  <DndContext
                    sensors={sensors}
                    collisionDetection={(args) => {
                      const pointerCollisions = pointerWithin(args);
                      return pointerCollisions.length > 0 ? pointerCollisions : closestCorners(args);
                    }}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragCancel={resetDragState}
                  >
                    <div
                      className={styles.timelineTable}
                      style={{
                        minWidth: `${timelineTableWidth}px`,
                      }}
                    >
                      <div className={styles.timelineHeaderMain}>
                        <div className={styles.timelineHeader}>
                          <div className={styles.timelineHeaderGroups} style={timelineGroupsStyle}>
                            {data.timeline.headerGroups.map((group) => {
                              const groupWidthPx = group.spanDays * timelineDayWidth;
                              return (
                                <div
                                  key={group.key}
                                  className={styles.timelineHeaderGroup}
                                  style={{ width: `${groupWidthPx}px` }}
                                >
                                  {groupWidthPx >= TIMELINE_HEADER_GROUP_MIN_LABEL_WIDTH_PX ? group.label : null}
                                </div>
                              );
                            })}
                          </div>
                          <div className={styles.timelineHeaderCells} style={timelineCellsStyle}>
                            {data.timeline.headerCells.map((cell) => (
                              <div
                                key={cell.key}
                                className={[
                                  styles.timelineHeaderCell,
                                  data.timeline.selectedScale === 'month' ? styles.timelineHeaderCellMonth : '',
                                  data.timeline.selectedScale === 'month' && cell.isWeekDivider
                                    ? styles.timelineHeaderCellMonthWeekDivider
                                    : '',
                                  cell.secondaryLabel ? styles.timelineHeaderCellDaily : styles.timelineHeaderCellInterval,
                                  cell.isSunday ? styles.timelineHeaderCellSunday : '',
                                  cell.isSaturday ? styles.timelineHeaderCellSaturday : '',
                                  cell.isWeekend ? styles.timelineHeaderCellWeekend : '',
                                  cell.isToday ? styles.timelineHeaderCellToday : '',
                                  !cell.label && !cell.secondaryLabel ? styles.timelineHeaderCellBlank : '',
                                ].filter(Boolean).join(' ')}
                                style={{ width: `${cell.spanDays * timelineDayWidth}px` }}
                              >
                                {cell.label ? <span className={[
                                  styles.timelineHeaderCellLabel,
                                  cell.isToday ? styles.timelineHeaderCellTodayLabel : '',
                                ].filter(Boolean).join(' ')}>{cell.label}</span> : null}
                                {cell.secondaryLabel ? <span>{cell.secondaryLabel}</span> : null}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div ref={timelineBodyRef} className={styles.timelineBody}>
                        {typeof todayLineLeft === 'number' ? (
                          <Tooltip title={todayTooltipTitle}>
                            <span
                              className={styles.timelineTodayLineHitArea}
                              style={{ left: `${todayLineLeft}px` }}
                              aria-hidden
                            >
                              <span className={styles.timelineTodayLine} />
                            </span>
                          </Tooltip>
                        ) : null}
                        {visibleTimelineRows.length === 0 ? (
                          <div className={styles.timelineEmptyBody}>
                            <Empty image={(<RepositoryEmptyStateImage />)} description={data.emptyDescription} />
                          </div>
                        ) : (
                          <>
                            {timelineRowsWithRenderBar.map((row) => (
                              <TimelineBodyRow
                                key={row.key}
                                row={row}
                                canManageMilestones={canManageMilestones}
                                locale={locale}
                                isDropTarget={row.kind === 'milestone' && dropTargetMilestoneId === row.milestoneId}
                                timelineGridBackgroundStyle={timelineGridBackgroundStyle}
                                timelineDayWidth={timelineDayWidth}
                                timelineScrollLeft={timelineScrollMetrics.left}
                                timelineViewportWidth={timelineScrollMetrics.viewportWidth}
                                jumpToLeftItemAriaLabel={(label) => t('timeline.jumpToLeftItemAriaLabel', { label })}
                                jumpToRightItemAriaLabel={(label) => t('timeline.jumpToRightItemAriaLabel', { label })}
                                onCommitMilestoneMove={handleCommitMilestoneMove}
                                onRevealTimelineBar={handleRevealTimelineBar}
                                onJumpTimelineToDate={handleJumpTimelineToDate}
                                onSelectMilestone={handleSelectMilestone}
                                onSelectTicket={handleSelectTicket}
                              />
                            ))}
                            {Array.from({ length: timelinePlaceholderRowCount }).map((_, index) => (
                              <div
                                key={`timeline-body-placeholder-${String(index)}`}
                                className={`${styles.timelineBodyRow} ${styles.timelinePlaceholderRow}`}
                                aria-hidden
                              >
                                <div className={styles.timelineBodyGrid} style={timelineGridBackgroundStyle} />
                              </div>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  </DndContext>
                </div>
              </div>
            </div>
          </section>
        )}

        {data.detailPanel ? (
          <MilestoneDetailDrawer
            panel={data.detailPanel}
            rootStyle={rootStyle}
            isEditing={editingMilestoneId === data.detailPanel.milestoneId}
            isSubmittingEdit={isSubmittingMilestoneEdit}
            onDirtyChange={setIsMilestoneEditDirty}
            onClose={handleCloseDetailPanel}
            onOpenTicket={handleSelectTicket}
            onStartEdit={handleEditMilestone}
            onCancelEdit={handleCancelMilestoneEdit}
            onSubmitEdit={handleSubmitMilestoneEdit}
            onQuickUpdateTicket={handleQuickUpdateMilestoneDetailTicket}
          />
        ) : null}

        {data.ticketDetailPanel ? (
          <TicketDetailDrawer
            panel={data.ticketDetailPanel}
            rootStyle={rootStyle}
            isEditing={editingTicketId === data.ticketDetailPanel.ticketId}
            isSubmittingEdit={isSubmittingTicketEdit}
            onDirtyChange={setIsTicketEditDirty}
            onClose={handleCloseTicketPanel}
            onStartEdit={handleEditTicket}
            onCancelEdit={handleCancelTicketEdit}
            onSubmitEdit={handleSubmitTicketEdit}
            onAddComment={typeof actions.onAddTicketPanelComment === 'function'
              ? async (payload) => {
                  const ticketId = data.ticketDetailPanel?.ticketId;
                  if (!ticketId) {
                    return;
                  }
                  await actions.onAddTicketPanelComment?.(ticketId, payload);
                }
              : undefined}
            onOpenMergeRequest={actions.onOpenTicketPanelMergeRequest
              ? (mergeRequestId) => {
                  void actions.onOpenTicketPanelMergeRequest?.(mergeRequestId);
                }
              : undefined}
            onOpenMilestone={handleSelectMilestone}
            onRequestDelete={handleRequestTicketDelete}
            isDeleteConfirmOpen={isTicketDeleteConfirmOpen}
            isDeleting={isDeletingTicket}
            onCancelDelete={handleCancelTicketDelete}
            onConfirmDelete={() => {
              void handleConfirmTicketDelete();
            }}
            deleteConfirmTitle={t('ticketDetail.messages.deleteConfirmTitle')}
            deleteConfirmDescription={t('ticketDetail.messages.deleteConfirmDescription', {
              taskName: data.ticketDetailPanel.title,
            })}
            deleteConfirmOkText={tCommon('delete')}
          />
        ) : null}
      </div>

      <BasicModal
        open={isMilestoneLeaveConfirmOpen}
        title={tMilestoneForm('messages.cancelConfirmTitle')}
        onCancel={closeMilestoneLeaveConfirm}
        footer={[
          <BasicModal.CancelButton key='cancel' onClick={closeMilestoneLeaveConfirm}>
            {tCommon('cancel')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton key='leave' onClick={confirmMilestoneLeave}>
            {tMilestoneForm('messages.cancelConfirmOkText')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        {tMilestoneForm('messages.cancelConfirmDescription')}
      </BasicModal>

      <BasicModal
        open={isTicketLeaveConfirmOpen}
        title={tTicketForm('messages.cancelConfirmTitle')}
        onCancel={closeTicketLeaveConfirm}
        footer={[
          <BasicModal.CancelButton key='cancel' onClick={closeTicketLeaveConfirm}>
            {tCommon('cancel')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton key='leave' onClick={confirmTicketLeave}>
            {tTicketForm('messages.cancelConfirmOkText')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        {tTicketForm('messages.cancelConfirmDescription')}
      </BasicModal>
    </div>
  );
}
