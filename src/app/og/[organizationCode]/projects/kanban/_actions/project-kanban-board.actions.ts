'use client';

import { PMS_KANBAN_COLUMN_TYPES } from '@/lib/projects/pms-column-type';
import {
  createPmsProjectColumn,
  fetchPmsProjectTasks,
} from '@/services/pms-api';
import {
  deleteProjectKanbanColumn,
  reorderProjectKanbanColumns,
  updateProjectKanbanColumnName,
} from './project-kanban-column.actions';
import type {
  CreateProjectKanbanPageActionsOptions,
  ProjectKanbanActionOverrides,
} from './project-kanban-action.types';
import {
  getDraftInsertIndex,
  MAX_COLUMN_TITLE_LENGTH,
  moveColumnIds,
} from '../_components/project-kanban.model';

export const createProjectKanbanBoardActionOverrides = ({
  columnItems,
  draftBoardTitle,
  editingColumnTitle,
  isDraftBoardOpen,
  messageApi,
  queryClient,
  selectedProjectId,
  setDraftBoardTitle,
  setEditingColumnId,
  setEditingColumnTitle,
  setIsBoardCreating,
  setIsDraftBoardOpen,
  setSelectedCardKey,
  tKanban,
}: CreateProjectKanbanPageActionsOptions): ProjectKanbanActionOverrides => {
  return {
    onCreateBoard: async () => {
      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      if (isDraftBoardOpen) {
        return;
      }

      setEditingColumnId(undefined);
      setEditingColumnTitle('');
      setDraftBoardTitle('');
      setIsDraftBoardOpen(true);
    },
    onCancelCreateBoard: async () => {
      setDraftBoardTitle('');
      setIsDraftBoardOpen(false);
    },
    onCreateBoardTitleChange: async (title) => {
      setDraftBoardTitle(title.slice(0, MAX_COLUMN_TITLE_LENGTH));
    },
    onSubmitCreateBoard: async () => {
      const trimmedTitle = draftBoardTitle.trim();

      if (!selectedProjectId) {
        throw new Error(tKanban('emptyGuideMessage'));
      }

      if (!trimmedTitle) {
        throw new Error(tKanban('validation.columnTitleRequired'));
      }

      setIsBoardCreating(true);
      try {
        const createdColumn = await createPmsProjectColumn({
          pmsId: selectedProjectId,
          name: trimmedTitle,
          columnType: PMS_KANBAN_COLUMN_TYPES.NORMAL,
          orderNo: columnItems.length,
        });

        if (createdColumn.columnId > 0) {
          const nextIds = columnItems.map((column) => column.columnId);
          nextIds.splice(getDraftInsertIndex(columnItems), 0, createdColumn.columnId);
          await reorderProjectKanbanColumns(selectedProjectId, nextIds);
        }

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-project-columns', selectedProjectId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectId] }),
        ]);

        setDraftBoardTitle('');
        setIsDraftBoardOpen(false);
        void messageApi.success(tKanban('messages.createBoardSuccess', { title: trimmedTitle }));
      } finally {
        setIsBoardCreating(false);
      }
    },
    onEditColumnTitle: async (column) => {
      if (!column.columnId) {
        return;
      }

      setIsDraftBoardOpen(false);
      setDraftBoardTitle('');
      setEditingColumnId(column.columnId);
      setEditingColumnTitle(column.title.slice(0, MAX_COLUMN_TITLE_LENGTH));
    },
    onChangeColumnTitle: async (_column, title) => {
      setEditingColumnTitle(title.slice(0, MAX_COLUMN_TITLE_LENGTH));
    },
    onSubmitColumnTitle: async (column) => {
      if (!selectedProjectId || !column.columnId) {
        return;
      }

      const trimmedTitle = editingColumnTitle.trim();
      if (!trimmedTitle) {
        throw new Error(tKanban('validation.columnTitleRequired'));
      }

      if (trimmedTitle === column.title.trim()) {
        setEditingColumnId(undefined);
        setEditingColumnTitle('');
        return;
      }

      await updateProjectKanbanColumnName(selectedProjectId, column.columnId, trimmedTitle);
      await queryClient.invalidateQueries({ queryKey: ['pms-project-columns', selectedProjectId] });
      setEditingColumnId(undefined);
      setEditingColumnTitle('');
      void messageApi.success(tKanban('messages.renameBoardSuccess', { title: trimmedTitle }));
    },
    onCancelColumnTitle: async () => {
      setEditingColumnId(undefined);
      setEditingColumnTitle('');
    },
    onMoveColumn: async (column, direction) => {
      if (!selectedProjectId || !column.columnId) {
        return;
      }

      const nextIds = moveColumnIds(columnItems, column.columnId, direction);
      await reorderProjectKanbanColumns(selectedProjectId, nextIds);
      await queryClient.invalidateQueries({ queryKey: ['pms-project-columns', selectedProjectId] });
      void messageApi.success(tKanban('messages.moveBoardSuccess', { title: column.title }));
    },
    onCheckDeleteColumn: async (column) => {
      if (!selectedProjectId || !column.columnId) {
        return {
          canDelete: false,
          taskCount: 0,
        };
      }

      const latestTasks = await queryClient.fetchQuery({
        queryKey: ['pms-project-tasks', selectedProjectId, 'delete-check'],
        queryFn: async () => fetchPmsProjectTasks(selectedProjectId),
        staleTime: 0,
      });
      const taskCount = latestTasks.filter((task) => task.statusColumnId === column.columnId).length;

      return {
        canDelete: taskCount === 0,
        taskCount,
      };
    },
    onDeleteColumn: async (column) => {
      if (!selectedProjectId || !column.columnId) {
        return;
      }

      await deleteProjectKanbanColumn(selectedProjectId, column.columnId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-project-columns', selectedProjectId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectId] }),
      ]);

      setSelectedCardKey(undefined);
      setEditingColumnId(undefined);
      setEditingColumnTitle('');
      void messageApi.success(tKanban('messages.deleteBoardSuccess', { title: column.title }));
    },
  };
};
