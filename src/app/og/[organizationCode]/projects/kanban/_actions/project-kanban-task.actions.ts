'use client';

import {
  deletePmsTask,
  movePmsTask,
  updatePmsTask,
  type PmsTaskItem,
} from '@/services/pms-api';
import { postPmsTicketComment } from '@/services/pms-ticket-detail-api';
import { normalizePmsAssigneeField, toNumberOrUndefined } from '@/lib/projects/pms-form-helpers';
import {
  normalizePmsTaskPriority,
  resolvePmsTaskPriorityCode,
} from '@/lib/projects/pms-task-normalizer';
import type {
  CreateProjectKanbanPageActionsOptions,
  ProjectKanbanActionOverrides,
} from './project-kanban-action.types';
import {
  applyMovedTaskSnapshot,
  buildTaskFormInitialValues,
  DEFAULT_VISIBLE_CARD_COUNT,
  LOAD_MORE_STEP,
  type ProjectKanbanSortKey,
  updateTaskListAfterMove,
} from '../_components/project-kanban.model';

export const createProjectKanbanTaskActionOverrides = ({
  cardEntryByKey,
  messageApi,
  queryClient,
  selectedProjectId,
  selectedTask,
  setDraftBoardTitle,
  setEditingColumnId,
  setEditingColumnTitle,
  setIsBoardCreating,
  setIsCardMovePending,
  setIsDraftBoardOpen,
  setMovingCardKey,
  setSelectedCardKey,
  setSelectedFilterKey,
  setSelectedProjectKey,
  setTaskCreateInitialValues,
  setTaskEditState,
  setVisibleCardCountByColumn,
  tKanban,
  taskCreateCancelHandlerRef,
  taskEditCancelHandlerRef,
}: CreateProjectKanbanPageActionsOptions): ProjectKanbanActionOverrides => {
  return {
    onProjectChange: async (projectKey) => {
      setSelectedProjectKey(projectKey);
      setVisibleCardCountByColumn({});
      setIsDraftBoardOpen(false);
      setDraftBoardTitle('');
      setIsBoardCreating(false);
      setMovingCardKey(undefined);
      setIsCardMovePending(false);
      setEditingColumnId(undefined);
      setEditingColumnTitle('');
      setSelectedCardKey(undefined);
      setTaskCreateInitialValues(undefined);
      setTaskEditState(undefined);
      taskCreateCancelHandlerRef.current = null;
      taskEditCancelHandlerRef.current = null;
    },
    onFilterChange: async (filterKey) => {
      setSelectedFilterKey(filterKey as ProjectKanbanSortKey);
      setVisibleCardCountByColumn({});
    },
    onCreateCard: async (column) => {
      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      setSelectedCardKey(undefined);
      setTaskEditState(undefined);
      setTaskCreateInitialValues({
        projectId: String(selectedProjectId),
        progressStatus: column.columnId ? String(column.columnId) : undefined,
      });
    },
    onLoadMore: async (column) => {
      setVisibleCardCountByColumn((prev) => ({
        ...prev,
        [column.key]: (prev[column.key] ?? DEFAULT_VISIBLE_CARD_COUNT) + LOAD_MORE_STEP,
      }));
    },
    onSelectCard: async (_column, card) => {
      setTaskCreateInitialValues(undefined);
      setTaskEditState(undefined);
      taskCreateCancelHandlerRef.current = null;
      taskEditCancelHandlerRef.current = null;
      setSelectedCardKey(card.key);
    },
    onCloseCardDetail: async () => {
      setSelectedCardKey(undefined);
    },
    onEditTask: async (card) => {
      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      const fallbackTask = cardEntryByKey.get(card.key)?.task;
      const resolvedTask = selectedTask?.taskId === card.taskId
        ? selectedTask
        : fallbackTask;

      if (!resolvedTask) {
        throw new Error(tKanban('detailLoadFailed'));
      }

      setTaskCreateInitialValues(undefined);
      taskCreateCancelHandlerRef.current = null;
      setTaskEditState({
        taskId: card.taskId,
        initialValues: buildTaskFormInitialValues(selectedProjectId, resolvedTask),
      });
    },
    onSubmitTicketPanelEdit: async (ticketId, values) => {
      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      const numericTicketId = Number(ticketId);
      if (!Number.isFinite(numericTicketId) || numericTicketId <= 0) {
        throw new Error(tKanban('detailLoadFailed'));
      }

      const fallbackTask = Array.from(cardEntryByKey.values())
        .find((entry) => entry.task.taskId === numericTicketId)
        ?.task;
      const task = selectedTask?.taskId === numericTicketId
        ? selectedTask
        : fallbackTask;
      if (!task) {
        throw new Error(tKanban('detailLoadFailed'));
      }

      const nextPriority = values.priority ?? normalizePmsTaskPriority(task.priority);
      const nextStatusColumnId = toNumberOrUndefined(values.progressStatus) ?? task.statusColumnId;

      await updatePmsTask({
        pmsId: selectedProjectId,
        taskId: numericTicketId,
        title: values.title,
        description: values.description ?? '',
        type: values.ticketType ?? task.type,
        priority: resolvePmsTaskPriorityCode(nextPriority),
        assigneeId: normalizePmsAssigneeField(values.assigneeIds, ''),
        milestoneId: task.milestoneId,
        statusColumnId: nextStatusColumnId,
        orderNo: task.orderNo,
        lastMovedAt: task.lastMovedAt,
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-task-detail', selectedProjectId, numericTicketId] }),
      ]);
    },
    onAddTicketPanelComment: async (ticketId, payload) => {
      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      const numericTicketId = Number(ticketId);
      if (!Number.isFinite(numericTicketId) || numericTicketId <= 0) {
        throw new Error(tKanban('detailLoadFailed'));
      }

      await postPmsTicketComment({
        taskId: numericTicketId,
        message: payload.text,
      });

      await queryClient.invalidateQueries({ queryKey: ['pms-project-ticket-activity', numericTicketId] });
    },
    onDeleteTask: async (card) => {
      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      await deletePmsTask(selectedProjectId, card.taskId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-task-detail', selectedProjectId, card.taskId] }),
      ]);

      setTaskEditState(undefined);
      taskEditCancelHandlerRef.current = null;
      setSelectedCardKey(undefined);
    },
    onDeleteTicketPanel: async (ticketId) => {
      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      const numericTicketId = Number(ticketId);
      if (!Number.isFinite(numericTicketId) || numericTicketId <= 0) {
        throw new Error(tKanban('detailLoadFailed'));
      }

      await deletePmsTask(selectedProjectId, numericTicketId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-task-detail', selectedProjectId, numericTicketId] }),
      ]);

      setTaskEditState(undefined);
      taskEditCancelHandlerRef.current = null;
      setSelectedCardKey(undefined);
    },
    onMoveCard: async ({ card, fromColumn, toColumn, orderNo }) => {
      if (!selectedProjectId || !fromColumn.columnId || !toColumn.columnId || fromColumn.key === toColumn.key) {
        return;
      }

      const tasksQueryKey = ['pms-project-tasks', selectedProjectId] as const;
      const taskDetailQueryKey = ['pms-project-task-detail', selectedProjectId, card.taskId] as const;
      const movedAt = new Date().toISOString();

      setIsCardMovePending(true);
      setMovingCardKey(card.key);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: tasksQueryKey }),
        queryClient.cancelQueries({ queryKey: taskDetailQueryKey }),
      ]);

      const previousTasks = queryClient.getQueryData<PmsTaskItem[]>(tasksQueryKey);
      const previousTaskDetail = queryClient.getQueryData<PmsTaskItem>(taskDetailQueryKey);

      queryClient.setQueryData<PmsTaskItem[] | undefined>(
        tasksQueryKey,
        (currentTasks) => updateTaskListAfterMove(currentTasks, card.taskId, toColumn.columnId!, orderNo, movedAt),
      );

      if (previousTaskDetail) {
        queryClient.setQueryData<PmsTaskItem>(
          taskDetailQueryKey,
          applyMovedTaskSnapshot(previousTaskDetail, toColumn.columnId, orderNo, movedAt),
        );
      }

      try {
        await movePmsTask({
          pmsId: selectedProjectId,
          taskId: card.taskId,
          toColumnId: toColumn.columnId,
          orderNo,
        });

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: tasksQueryKey }),
          queryClient.invalidateQueries({ queryKey: taskDetailQueryKey }),
          queryClient.invalidateQueries({ queryKey: ['pms-task-list'] }),
        ]);

        void messageApi.success(tKanban('messages.moveTaskSuccess', {
          taskName: card.taskName,
          column: toColumn.title,
        }));
      } catch (error) {
        queryClient.setQueryData(tasksQueryKey, previousTasks);

        if (previousTaskDetail) {
          queryClient.setQueryData(taskDetailQueryKey, previousTaskDetail);
        }

        throw error instanceof Error
          ? new Error(error.message || tKanban('messages.moveTaskFailed'))
          : new Error(tKanban('messages.moveTaskFailed'));
      } finally {
        setIsCardMovePending(false);
        setMovingCardKey(undefined);
      }
    },
  };
};
