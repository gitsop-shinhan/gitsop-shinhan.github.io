'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import type { Dispatch, SetStateAction } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import {
  createProjectTaskListScreenActions,
  type ProjectTaskListScreenActions,
} from '@/components/projects/project-task-list-screen/actions';
import type {
  ProjectTaskListFilters,
  ProjectTaskRow,
  ProjectTaskSearchCriteria,
} from '@/components/projects/project-task-list-screen/types';
import {
  resolvePmsTaskPriorityCode,
  resolvePmsTaskProgressStatus,
} from '@/lib/projects/pms-task-normalizer';
import {
  buildPmsTaskDetailPath,
  buildPmsTaskListPath,
  buildPmsTicketQueryString,
} from '@/lib/projects/pms-ticket-route';
import {
  fetchPmsProjectColumns,
  updatePmsTask,
  type PmsKanbanColumnItem,
  type PmsTaskItem,
  type UpdatePmsTaskPayload,
} from '@/services/pms-api';

type CreateProjectTaskListPageActionsOptions = {
  navigate: (href: string) => void;
  organizationCode: string;
  queryClient: QueryClient;
  setFilters: Dispatch<SetStateAction<ProjectTaskListFilters>>;
  setSearchCriteria: Dispatch<SetStateAction<ProjectTaskSearchCriteria>>;
  updateTask?: (payload: UpdatePmsTaskPayload) => Promise<PmsTaskItem>;
  fetchProjectColumns?: (pmsId: number) => Promise<PmsKanbanColumnItem[]>;
};

const PMS_TASK_LIST_QUERY_KEY = ['pms-task-list'] as const;

const updateTaskListRow = (
  rows: ProjectTaskRow[] | undefined,
  targetRow: ProjectTaskRow,
  patch: Partial<Pick<ProjectTaskRow, 'priority' | 'statusColumnId' | 'progressStatus' | 'progressStatusLabel' | 'statusColumnOptions'>>,
) => {
  if (!Array.isArray(rows)) {
    return rows;
  }

  return rows.map((row) => {
    if (row.pmsId !== targetRow.pmsId || row.taskId !== targetRow.taskId) {
      return row;
    }

    return {
      ...row,
      ...patch,
    };
  });
};

const invalidateTaskQueries = async (
  queryClient: QueryClient,
  row: ProjectTaskRow,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: PMS_TASK_LIST_QUERY_KEY }),
    queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', row.pmsId] }),
    queryClient.invalidateQueries({ queryKey: ['pms-project-task-detail', row.pmsId, row.taskId] }),
  ]);
};

const applyOptimisticTaskRowUpdate = async (
  queryClient: QueryClient,
  row: ProjectTaskRow,
  patch: Partial<Pick<ProjectTaskRow, 'priority' | 'statusColumnId' | 'progressStatus' | 'progressStatusLabel' | 'statusColumnOptions'>>,
  persist: () => Promise<void>,
) => {
  const previousRows = queryClient.getQueryData<ProjectTaskRow[]>(PMS_TASK_LIST_QUERY_KEY);

  queryClient.setQueryData<ProjectTaskRow[] | undefined>(
    PMS_TASK_LIST_QUERY_KEY,
    (currentRows) => updateTaskListRow(currentRows, row, patch),
  );

  try {
    await persist();
    await invalidateTaskQueries(queryClient, row);
  } catch (error) {
    queryClient.setQueryData(PMS_TASK_LIST_QUERY_KEY, previousRows);
    throw error;
  }
};

export const createProjectTaskListPageActions = ({
  fetchProjectColumns = fetchPmsProjectColumns,
  navigate,
  organizationCode,
  queryClient,
  setFilters,
  setSearchCriteria,
  updateTask = updatePmsTask,
}: CreateProjectTaskListPageActionsOptions): ProjectTaskListScreenActions => {
  return createProjectTaskListScreenActions({
    onClearCompletedMilestone: () => navigate(buildPmsTaskListPath(organizationCode)),
    onSearch: async (criteria) => {
      setSearchCriteria(criteria);
    },
    onChangeFilters: async (nextFilters) => {
      setFilters(nextFilters);
    },
    onCreateTask: async () => {
      navigate(`/og/${organizationCode}/projects/tasks/new`);
    },
    onSelectTask: async (row) => {
      navigate(`${buildPmsTaskDetailPath(organizationCode, row.taskId)}${buildPmsTicketQueryString({
        pmsId: row.pmsId,
        taskId: row.taskId,
        mrInfoSeq: row.mrInfoSeq,
      })}`);
    },
    onUpdatePriority: async (row, nextPriority) => {
      if (row.priority === nextPriority) {
        return;
      }

      await applyOptimisticTaskRowUpdate(queryClient, row, { priority: nextPriority }, async () => {
        await updateTask({
          pmsId: row.pmsId,
          taskId: row.taskId,
          priority: resolvePmsTaskPriorityCode(nextPriority),
        });
      });
    },
    onUpdateProgressStatus: async (row, nextStatusColumnId) => {
      if (row.statusColumnId === nextStatusColumnId) {
        return;
      }

      const projectColumns = await fetchProjectColumns(row.pmsId);
      const nextStatusColumn = projectColumns.find((column) => column.columnId === nextStatusColumnId);

      if (!nextStatusColumn) {
        throw new Error(clientFeedback('missingColumn'));
      }

      const nextProgressStatusLabel = nextStatusColumn.name?.trim();
      const nextProgressStatus = resolvePmsTaskProgressStatus(nextStatusColumnId, projectColumns);

      await applyOptimisticTaskRowUpdate(
        queryClient,
        row,
        {
          statusColumnId: nextStatusColumnId,
          progressStatus: nextProgressStatus,
          progressStatusLabel: nextProgressStatusLabel || row.progressStatusLabel,
          statusColumnOptions: [...projectColumns]
            .sort((left, right) => left.orderNo - right.orderNo)
            .map((column) => ({
              columnId: column.columnId,
              label: column.name?.trim() || String(column.columnId),
              progressStatus: resolvePmsTaskProgressStatus(column.columnId, projectColumns),
            })),
        },
        async () => {
          await updateTask({
            pmsId: row.pmsId,
            taskId: row.taskId,
            statusColumnId: nextStatusColumnId,
          });
        },
      );
    },
  });
};
