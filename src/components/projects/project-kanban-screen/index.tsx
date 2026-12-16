'use client';

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  } from '@dnd-kit/core';
import {
  Button,
  Empty,
  Select,
  Spin,
  Tooltip,
  Typography,
  message,
  theme,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { useTranslations } from 'next-intl';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { BasicModal } from '@/components/layout';
import {
  buildKanbanBoardStyleVars,
  kanbanBoardStyles,
} from '@/components/common/kanban-board';
import { DownOutlined, PlusOutlined, UpOutlined } from '@/components/common/icons';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import { resolveProjectSelectValue } from '@/lib/projects/project-kanban-select';
import type { ProjectKanbanScreenActions } from './actions';
import type {
  ProjectKanbanCard,
  ProjectKanbanColumn,
  ProjectKanbanScreenData,
} from './types';
import TaskDetailDrawer from './components/detail/TaskDetailDrawer';
import KanbanCardContent from './components/kanban/KanbanCardContent';
import KanbanColumn from './components/kanban/KanbanColumn';
import SortableKanbanCard from './components/kanban/SortableKanbanCard';
import styles from './project-kanban-screen.module.css';

const COLUMN_DROP_ZONE_PREFIX = 'kanban-column-dropzone-';
const PROJECT_SELECT_ID = 'project-kanban-project-select';
const FILTER_SELECT_ID = 'project-kanban-filter-select';
const PANEL_OVERLAY_Z_INDEX = 1600;

type ProjectKanbanScreenProps = {
  data: ProjectKanbanScreenData;
  actions: ProjectKanbanScreenActions;
};

type KanbanDragData = {
  type: 'card' | 'column';
  columnKey: string;
  cardKey?: string;
};

type PendingVisualMove = {
  cardKey: string;
  fromColumnKey: string;
  toColumnKey: string;
  orderNo: number;
  fromCount: number;
  toCount: number;
};

const { Title } = Typography;

const applyPendingVisualMove = (
  columns: ProjectKanbanColumn[],
  pendingMove: PendingVisualMove,
): ProjectKanbanColumn[] => {
  const nextColumns = columns.map((column) => ({
    ...column,
    cards: [...column.cards],
  }));

  const fromColumn = nextColumns.find((column) => column.key === pendingMove.fromColumnKey);
  const toColumn = nextColumns.find((column) => column.key === pendingMove.toColumnKey);

  if (!fromColumn || !toColumn || fromColumn.key === toColumn.key) {
    return columns;
  }

  const cardIndex = fromColumn.cards.findIndex((card) => card.key === pendingMove.cardKey);
  if (cardIndex === -1) {
    return columns;
  }

  const [card] = fromColumn.cards.splice(cardIndex, 1);
  const nextIndex = Math.min(Math.max(pendingMove.orderNo, 0), toColumn.cards.length);

  toColumn.cards.splice(nextIndex, 0, {
    ...card,
    columnId: toColumn.columnId,
  });

  fromColumn.count = Math.max(0, fromColumn.count - 1);
  toColumn.count += 1;

  return nextColumns;
};

const resolveDragData = (
  source: unknown,
): KanbanDragData | undefined => {
  if (!source || typeof source !== 'object') {
    return undefined;
  }

  const record = source as Partial<KanbanDragData>;
  if (typeof record.columnKey !== 'string' || (record.type !== 'card' && record.type !== 'column')) {
    return undefined;
  }

  return {
    type: record.type,
    columnKey: record.columnKey,
    cardKey: typeof record.cardKey === 'string' ? record.cardKey : undefined,
  };
};

export default function ProjectKanbanScreen({ data, actions }: ProjectKanbanScreenProps) {
  const [messageApi, contextHolder] = message.useMessage();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isDeletingTask, setIsDeletingTask] = useState(false);
  const [isSubmittingTicketEdit, setIsSubmittingTicketEdit] = useState(false);
  const [isTicketEditDirty, setIsTicketEditDirty] = useState(false);
  const [isTicketLeaveConfirmOpen, setIsTicketLeaveConfirmOpen] = useState(false);
  const [isProjectSelectDropdownOpen, setIsProjectSelectDropdownOpen] = useState(false);
  const [isFilterSelectDropdownOpen, setIsFilterSelectDropdownOpen] = useState(false);
  const [draggingCardKey, setDraggingCardKey] = useState<string | undefined>(undefined);
  const [dropTargetColumnKey, setDropTargetColumnKey] = useState<string | undefined>(undefined);
  const [pendingVisualMove, setPendingVisualMove] = useState<PendingVisualMove | undefined>(undefined);
  const suppressedClickCardKeyRef = useRef<string | undefined>(undefined);
  const pendingTicketLeaveActionRef = useRef<(() => Promise<void> | void) | null>(null);
  const t = useTranslations('repository.projectPage.kanban');
  const tTaskEdit = useTranslations('repository.projectPage.taskEdit');
  const tTicketForm = useTranslations('repository.projectPage.milestoneTicketForm');
  const tCommon = useTranslations('common');
  const { token } = theme.useToken();

  const toastStyle = useMemo<CSSProperties>(() => ({
    zIndex: PANEL_OVERLAY_Z_INDEX,
  }), []);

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
    if (!pendingVisualMove) {
      return;
    }

    const sourceColumn = data.columns.find((column) => column.key === pendingVisualMove.fromColumnKey);
    const targetColumn = data.columns.find((column) => column.key === pendingVisualMove.toColumnKey);
    const isMoveReflected = Boolean(
      sourceColumn
      && targetColumn
      && (sourceColumn.count !== pendingVisualMove.fromCount || targetColumn.count !== pendingVisualMove.toCount),
    );

    if (!data.isCardMovePending || isMoveReflected) {
      setPendingVisualMove(undefined);
    }
  }, [data.columns, data.isCardMovePending, pendingVisualMove]);

  const presentedColumns = useMemo(() => {
    if (!pendingVisualMove) {
      return data.columns;
    }

    return applyPendingVisualMove(data.columns, pendingVisualMove);
  }, [data.columns, pendingVisualMove]);

  const projectOptions = useMemo(() => {
    return data.projectOptions.map((option) => ({
      value: option.key,
      label: option.label,
    }));
  }, [data.projectOptions]);

  const filterOptions = useMemo(() => {
    return data.filterOptions.map((option) => ({
      value: option.key,
      label: option.label,
    }));
  }, [data.filterOptions]);

  const hasSelectedProject = data.selectedProjectKey.trim().length > 0
    && data.selectedProjectKey !== '__none__';
  const selectedProjectValue = resolveProjectSelectValue(data.selectedProjectKey);
  const projectSelectSuffixIcon = useMemo(() => (
    isProjectSelectDropdownOpen
      ? <UpOutlined className={styles.selectIcon} />
      : <DownOutlined className={styles.selectIcon} />
  ), [isProjectSelectDropdownOpen]);
  const filterSelectSuffixIcon = useMemo(() => (
    isFilterSelectDropdownOpen
      ? <UpOutlined className={styles.selectIcon} />
      : <DownOutlined className={styles.selectIcon} />
  ), [isFilterSelectDropdownOpen]);

  const runAction = useCallback(async (runner: () => Promise<void> | void) => {
    try {
      await runner();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('actionFailed');
      messageApi.error(errorMessage);
    }
  }, [messageApi, t]);

  const isActiveCard = useCallback((cardKey: string) => {
    return data.activeCardKey === cardKey;
  }, [data.activeCardKey]);

  const consumeSuppressedClick = useCallback((cardKey: string) => {
    if (suppressedClickCardKeyRef.current !== cardKey) {
      return false;
    }

    suppressedClickCardKeyRef.current = undefined;
    return true;
  }, []);

  const cardMap = useMemo(() => {
    return new Map(
      presentedColumns.flatMap((column) => column.cards.map((card) => [card.key, card] as const)),
    );
  }, [presentedColumns]);

  const columnMap = useMemo(() => {
    return new Map(presentedColumns.map((column) => [column.key, column] as const));
  }, [presentedColumns]);

  const activeDragCard = draggingCardKey ? cardMap.get(draggingCardKey) : undefined;

  const screenStyle = useMemo<CSSProperties>(() => buildKanbanBoardStyleVars(token), [token]);

  useEffect(() => {
    if (data.ticketDetailPanel) {
      return;
    }

    setIsDeleteConfirmOpen(false);
    setIsTicketEditDirty(false);
    setIsTicketLeaveConfirmOpen(false);
    pendingTicketLeaveActionRef.current = null;
  }, [data.ticketDetailPanel]);

  const runWithTicketLeaveGuard = useCallback((action: () => Promise<void> | void) => {
    if (!isTicketEditDirty) {
      return action();
    }

    pendingTicketLeaveActionRef.current = action;
    setIsTicketLeaveConfirmOpen(true);
    return;
  }, [isTicketEditDirty]);

  const guardedActions = useMemo(() => {
    return {
      ...actions,
      onSelectCard: async (column: ProjectKanbanColumn, card: ProjectKanbanCard) => {
        const maybeResult = runWithTicketLeaveGuard(() => actions.onSelectCard(column, card));
        await maybeResult;
      },
      onCloseCardDetail: async () => {
        const maybeResult = runWithTicketLeaveGuard(() => actions.onCloseCardDetail());
        await maybeResult;
      },
    };
  }, [actions, runWithTicketLeaveGuard]);

  const handleSubmitTicketEdit = useCallback(async (values: ProjectMilestoneTicketFormValues) => {
    if (!data.ticketDetailPanel) {
      return;
    }

    setIsSubmittingTicketEdit(true);
    try {
      await actions.onSubmitTicketPanelEdit(data.ticketDetailPanel.ticketId, values);
      messageApi.success({
        content: tTaskEdit('messages.submitSuccess'),
        style: toastStyle,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : tTaskEdit('messages.submitFailed');
      messageApi.error({
        content: errorMessage,
        style: toastStyle,
      });
      throw error;
    } finally {
      setIsSubmittingTicketEdit(false);
    }
  }, [actions, data.ticketDetailPanel, messageApi, tTaskEdit, toastStyle]);

  const handleDeleteTask = useCallback(async () => {
    if (!data.ticketDetailPanel) {
      return;
    }

    setIsDeletingTask(true);
    try {
      await actions.onDeleteTicketPanel(data.ticketDetailPanel.ticketId);
      setIsDeleteConfirmOpen(false);
      messageApi.success({
        content: t('messages.deleteTaskSuccess'),
        style: toastStyle,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('messages.deleteTaskFailed');
      messageApi.error({
        content: errorMessage,
        style: toastStyle,
      });
    } finally {
      setIsDeletingTask(false);
    }
  }, [actions, data.ticketDetailPanel, messageApi, t, toastStyle]);

  const resetDragState = useCallback(() => {
    setDraggingCardKey(undefined);
    setDropTargetColumnKey(undefined);
  }, []);

  const resolveOverColumnKey = useCallback((source: unknown) => {
    const dragData = resolveDragData(source);
    if (dragData) {
      return dragData.columnKey;
    }

    if (typeof source === 'string' && source.startsWith(COLUMN_DROP_ZONE_PREFIX)) {
      return source.slice(COLUMN_DROP_ZONE_PREFIX.length);
    }

    return undefined;
  }, []);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    if (data.isCardMovePending) {
      return;
    }

    const dragData = resolveDragData(event.active.data.current);
    if (dragData?.type !== 'card' || !dragData.cardKey) {
      return;
    }

    suppressedClickCardKeyRef.current = dragData.cardKey;
    setDraggingCardKey(dragData.cardKey);
    setDropTargetColumnKey(undefined);
  }, [data.isCardMovePending]);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    if (!draggingCardKey) {
      return;
    }

    const nextColumnKey = resolveOverColumnKey(event.over?.data.current ?? event.over?.id);
    const nextColumn = nextColumnKey ? columnMap.get(nextColumnKey) : undefined;

    if (!nextColumn || !nextColumn.columnId || nextColumn.tone === 'draft') {
      setDropTargetColumnKey(undefined);
      return;
    }

    setDropTargetColumnKey(nextColumn.key);
  }, [columnMap, draggingCardKey, resolveOverColumnKey]);

  const handleDragCancel = useCallback(() => {
    setPendingVisualMove(undefined);
    resetDragState();
  }, [resetDragState]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const activeData = resolveDragData(event.active.data.current);
    const activeCardKey = activeData?.cardKey ?? (typeof event.active.id === 'string' ? event.active.id : undefined);
    const overColumnKey = resolveOverColumnKey(event.over?.data.current ?? event.over?.id);
    const activeCard = activeCardKey ? cardMap.get(activeCardKey) : undefined;
    const fromColumn = activeData?.columnKey ? columnMap.get(activeData.columnKey) : undefined;
    const toColumn = overColumnKey ? columnMap.get(overColumnKey) : undefined;

    if (
      !activeCard
      || !fromColumn
      || !toColumn
      || !fromColumn.columnId
      || !toColumn.columnId
      || toColumn.tone === 'draft'
      || fromColumn.key === toColumn.key
    ) {
      resetDragState();
      return;
    }

    const overCardKey = typeof event.over?.id === 'string' && cardMap.has(event.over.id)
      ? event.over.id
      : undefined;
    const dropIndex = overCardKey
      ? Math.max(0, toColumn.cards.findIndex((card) => card.key === overCardKey))
      : toColumn.cards.length;

    try {
      setPendingVisualMove({
        cardKey: activeCard.key,
        fromColumnKey: fromColumn.key,
        toColumnKey: toColumn.key,
        orderNo: dropIndex,
        fromCount: fromColumn.count,
        toCount: toColumn.count,
      });

      await runAction(() => actions.onMoveCard({
        card: activeCard,
        fromColumn,
        toColumn,
        orderNo: dropIndex,
      }));
    } finally {
      resetDragState();
    }
  }, [actions, cardMap, columnMap, resetDragState, resolveOverColumnKey, runAction]);

  const renderBoardContent = () => {
    if (!hasSelectedProject) {
      return (
        <div className={styles.emptyBoardPanel}>
          <Empty
            image={(<RepositoryEmptyStateImage />)}
            description={data.emptyGuideMessage}
            className={styles.emptyBoardState}
          />
        </div>
      );
    }

    if (data.isLoading) {
      return (
        <div className={styles.loadingPanel}>
          <Spin size="large" />
        </div>
      );
    }

    if (presentedColumns.length === 0 && !data.hasDraftBoard) {
      return (
        <div className={styles.emptyBoardPanel}>
          <div className={styles.boardEmptyText}>
            <p className={styles.boardEmptyTitle}>{data.boardEmptyTitle}</p>
            <p className={styles.boardEmptyDescription}>{data.boardEmptyDescription}</p>
          </div>
          <Button
            color='primary'
            variant='solid'
            size='large'
            icon={<PlusOutlined />}
            onClick={() => {
              void runAction(actions.onCreateBoard);
            }}
          >
            <span>{data.addBoardLabel}</span>
          </Button>
        </div>
      );
    }

    const addBoardButton = (
      <Button
        color='default'
        variant='outlined'
        size='large'
        icon={<PlusOutlined />}
        onClick={() => {
          void runAction(actions.onCreateBoard);
        }}
        disabled={!data.canAddBoard || data.isBoardCreating}
        aria-label={data.addBoardLabel}
      />
    );

    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={(event) => {
          void handleDragEnd(event);
        }}
        onDragCancel={handleDragCancel}
      >
        <div className={kanbanBoardStyles.boardLaneRow}>
          {presentedColumns.map((column) => (
            <KanbanColumn
              key={column.key}
              column={column}
              data={data}
              actions={guardedActions}
              onRunAction={runAction}
              isDropTarget={dropTargetColumnKey === column.key}
              isInteractionLocked={data.isCardMovePending}
              dropZoneId={`${COLUMN_DROP_ZONE_PREFIX}${column.key}`}
              renderCard={(card) => (
                <SortableKanbanCard
                  key={card.key}
                  card={card}
                  column={column}
                  data={data}
                  actions={guardedActions}
                  isActiveCard={isActiveCard(card.key)}
                  isInteractionLocked={data.isCardMovePending}
                  onRunAction={runAction}
                  consumeSuppressedClick={consumeSuppressedClick}
                />
              )}
            />
          ))}

          <div className={kanbanBoardStyles.addBoardWrap}>
            {data.canAddBoard || data.hasDraftBoard ? addBoardButton : (
              <Tooltip title={data.boardLimitMessage} placement="top">
                <span className={kanbanBoardStyles.addBoardTooltipWrap}>{addBoardButton}</span>
              </Tooltip>
            )}
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeDragCard ? (
            <div className={[kanbanBoardStyles.card, kanbanBoardStyles.cardOverlay].join(' ')}>
              <KanbanCardContent card={activeDragCard} assigneeLabel={data.assigneeLabel} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    );
  };

  return (
    <div className={styles.screen} style={screenStyle}>
      {contextHolder}

      <div className={`${styles.content} content-1604-fixed`}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} className={styles.breadcrumb} />

        <div className={styles.titleWrap}>
          <Title level={2} className={styles.title}>{data.title}</Title>
        </div>

        <div className={styles.controls}>
          <Select
            id={PROJECT_SELECT_ID}
            value={selectedProjectValue}
            placeholder={data.projectSelectPlaceholder}
            className={styles.projectSelect}
            suffix={projectSelectSuffixIcon}
            options={projectOptions}
            notFoundContent={data.projectEmptyMessage}
            allowClear
            onOpenChange={setIsProjectSelectDropdownOpen}
            onChange={(nextProjectKey) => {
              void runAction(() => actions.onProjectChange(String(nextProjectKey || '__none__')));
            }}
          />

          <Select
            id={FILTER_SELECT_ID}
            value={data.selectedFilterKey}
            placeholder={data.filterSelectPlaceholder}
            className={styles.filterSelect}
            suffix={filterSelectSuffixIcon}
            options={filterOptions}
            labelRender={({ label }) => t('sortBy', { option: String(label) })}
            onOpenChange={setIsFilterSelectDropdownOpen}
            onChange={(nextFilterKey) => {
              void runAction(() => actions.onFilterChange(String(nextFilterKey || 'created_desc')));
            }}
          />
        </div>

        {data.errorMessage ? (
          <div className={styles.errorWrap}>
            <p className={styles.errorText}>{data.errorMessage}</p>
          </div>
        ) : null}

        <section className={styles.boardArea}>
          {renderBoardContent()}
        </section>
      </div>

      <TaskDetailDrawer
        data={data}
        screenStyle={screenStyle}
        isDeleteConfirmOpen={isDeleteConfirmOpen}
        isDeletingTask={isDeletingTask}
        onDirtyStateChange={setIsTicketEditDirty}
        onClose={() => {
          void guardedActions.onCloseCardDetail();
        }}
        onSubmitEdit={handleSubmitTicketEdit}
        onOpenMilestone={actions.onOpenTicketPanelMilestone}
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
        isSubmittingEdit={isSubmittingTicketEdit}
        onRequestDelete={() => {
          setIsDeleteConfirmOpen(true);
        }}
        onCancelDelete={() => {
          setIsDeleteConfirmOpen(false);
        }}
        onConfirmDelete={() => {
          void handleDeleteTask();
        }}
        deleteConfirmTitle={t('messages.deleteTaskConfirmTitle')}
        deleteConfirmDescription={t('messages.deleteTaskConfirmDescription', {
          taskName: data.ticketDetailPanel?.title ?? '-',
        })}
        deleteConfirmOkText={t('detailActions.delete')}
      />

      <BasicModal
        open={isTicketLeaveConfirmOpen}
        title={tTicketForm('messages.cancelConfirmTitle')}
        zIndex={PANEL_OVERLAY_Z_INDEX}
        onCancel={() => {
          setIsTicketLeaveConfirmOpen(false);
          pendingTicketLeaveActionRef.current = null;
        }}
        maskClosable={false}
        footer={(
          <>
            <BasicModal.CancelButton
              key='cancel'
              onClick={() => {
                setIsTicketLeaveConfirmOpen(false);
                pendingTicketLeaveActionRef.current = null;
              }}
            >
              {tCommon('cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton
              key='leave'
              onClick={() => {
                const pendingAction = pendingTicketLeaveActionRef.current;
                setIsTicketLeaveConfirmOpen(false);
                pendingTicketLeaveActionRef.current = null;
                setIsTicketEditDirty(false);
                if (!pendingAction) {
                  return;
                }
                void runAction(pendingAction);
              }}
            >
              {tTicketForm('messages.cancelConfirmOkText')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        {tTicketForm('messages.cancelConfirmDescription')}
      </BasicModal>
    </div>
  );
}
