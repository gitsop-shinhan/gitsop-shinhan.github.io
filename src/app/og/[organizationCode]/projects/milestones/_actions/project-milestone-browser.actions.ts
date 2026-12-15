'use client';

import type { QueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import {
  createProjectMilestoneBrowserScreenActions,
  type ProjectMilestoneBrowserScreenActions,
} from '@/components/projects/project-milestone-browser-screen/actions';
import type {
  ProjectMilestoneListSearchCriteria,
  ProjectMilestoneListRow,
} from '@/components/projects/project-milestone-browser-screen/types';
import type { ProjectMilestoneFormValues } from '@/components/projects/project-milestone-form-screen/types';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import {
  buildMilestoneCsv,
  shiftTimelineWindow,
  type MilestoneStatus,
  type MilestoneSummary,
  type MilestoneTimelineScale,
  type MilestoneViewMode,
} from '@/lib/projects/milestone-model';
import {
  normalizePmsAssigneeField,
  toNumberOrUndefined,
  toDateYmd,
} from '@/lib/projects/pms-form-helpers';
import { buildPmsMilestoneQueryString } from '@/lib/projects/pms-milestone-route';
import { downloadTextFile } from '@/lib/utils/download-file';
import {
  normalizePmsTaskPriority,
  resolvePmsTaskPriorityCode,
} from '@/lib/projects/pms-task-normalizer';
import {
  deletePmsTask,
  updatePmsProjectMilestone,
  type PmsMilestoneItem,
  updatePmsTask,
  type PmsTaskItem,
} from '@/services/pms-api';
import { postPmsTicketComment } from '@/services/pms-ticket-detail-api';
import {
  formatMilestoneBrowserDateKey,
  MILESTONE_BROWSER_LIST_PAGE_SIZE,
} from '../_components/project-milestone-browser-list.model';

type ProjectMilestoneBrowserTranslateFn = (
  key: string,
  values?: Record<string, string | number | Date>,
) => string;

type CreateProjectMilestoneBrowserPageActionsOptions = {
  canManageMilestones: boolean;
  filteredListSummaries: MilestoneSummary[];
  navigate: (href: string) => void;
  organizationCode: string;
  projectMilestones?: PmsMilestoneItem[];
  projectTasks?: PmsTaskItem[];
  queryClient: QueryClient;
  selectedProjectNumericId?: number;
  selectedViewMode: MilestoneViewMode;
  setListSearchCriteria: Dispatch<SetStateAction<ProjectMilestoneListSearchCriteria>>;
  setListStatusFilters: Dispatch<SetStateAction<MilestoneStatus[]>>;
  setReferenceDate: Dispatch<SetStateAction<Date>>;
  setTimelineWindowExpansion: Dispatch<SetStateAction<{ prevChunks: number; nextChunks: number }>>;
  setSelectedMilestoneId: Dispatch<SetStateAction<string | undefined>>;
  setSelectedProjectId: Dispatch<SetStateAction<string | undefined>>;
  setSelectedTicketId: Dispatch<SetStateAction<string | undefined>>;
  setSelectedViewMode: Dispatch<SetStateAction<MilestoneViewMode>>;
  setTimelineScale: Dispatch<SetStateAction<MilestoneTimelineScale>>;
  setTimelineSearchCriteria: Dispatch<SetStateAction<ProjectMilestoneListSearchCriteria>>;
  setTimelineStatusFilter: Dispatch<SetStateAction<string>>;
  setVisibleCount: Dispatch<SetStateAction<number>>;
  tMilestoneBrowser: ProjectMilestoneBrowserTranslateFn;
  timelineScale: MilestoneTimelineScale;
};

const MAX_TIMELINE_WINDOW_EXTENSION_CHUNKS = 24;
const DEFAULT_TIMELINE_WINDOW_EXPANSION = {
  prevChunks: 1,
  nextChunks: 1,
};

const getDefaultTimelineWindowExpansion = () => ({
  ...DEFAULT_TIMELINE_WINDOW_EXPANSION,
});

const extractTaskIds = (ticketIds?: string[]) => {
  return Array.from(new Set((ticketIds ?? [])
    .map((ticketId) => {
      const [, taskId] = ticketId.split(':');
      const parsed = Number(taskId);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
    })
    .filter((taskId): taskId is number => typeof taskId === 'number')));
};

export const createProjectMilestoneBrowserPageActions = ({
  canManageMilestones,
  filteredListSummaries,
  navigate,
  organizationCode,
  projectMilestones,
  projectTasks,
  queryClient,
  selectedProjectNumericId,
  selectedViewMode,
  setListSearchCriteria,
  setListStatusFilters,
  setReferenceDate,
  setTimelineWindowExpansion,
  setSelectedMilestoneId,
  setSelectedProjectId,
  setSelectedTicketId,
  setSelectedViewMode,
  setTimelineScale,
  setTimelineSearchCriteria,
  setTimelineStatusFilter,
  setVisibleCount,
  tMilestoneBrowser,
  timelineScale,
}: CreateProjectMilestoneBrowserPageActionsOptions): ProjectMilestoneBrowserScreenActions => {
  let latestSelectedProjectNumericId = selectedProjectNumericId;

  return createProjectMilestoneBrowserScreenActions({
    onSelectProject: async (projectId) => {
      latestSelectedProjectNumericId = toNumberOrUndefined(projectId);
      setSelectedProjectId(projectId);
      setTimelineSearchCriteria({});
      setListSearchCriteria({});
      setListStatusFilters([]);
      setReferenceDate(new Date());
      setTimelineWindowExpansion(getDefaultTimelineWindowExpansion());
      setSelectedMilestoneId(undefined);
      setSelectedTicketId(undefined);
    },
    onCreateMilestone: async () => {
      if (!canManageMilestones) {
        return;
      }
      navigate(`/og/${organizationCode}/projects/milestones/new${buildPmsMilestoneQueryString({ pmsId: latestSelectedProjectNumericId })}`);
    },
    onChangeViewMode: async (viewMode) => {
      setSelectedViewMode(viewMode);
    },
    onChangeTimelineStatus: async (status) => {
      setTimelineStatusFilter(status);
    },
    onChangeTimelineScale: async (scale) => {
      setTimelineScale(scale);
      setTimelineWindowExpansion(getDefaultTimelineWindowExpansion());
    },
    onResetTimeline: async () => {
      setReferenceDate(new Date());
      setTimelineWindowExpansion(getDefaultTimelineWindowExpansion());
    },
    onShiftTimeline: async (direction) => {
      setReferenceDate((current) => shiftTimelineWindow(current, timelineScale, direction));
      setTimelineWindowExpansion(getDefaultTimelineWindowExpansion());
    },
    onExtendTimelineWindow: async (direction) => {
      setTimelineWindowExpansion((current) => {
        if (direction === 'prev') {
          return {
            ...current,
            prevChunks: Math.min(current.prevChunks + 1, MAX_TIMELINE_WINDOW_EXTENSION_CHUNKS),
          };
        }

        return {
          ...current,
          nextChunks: Math.min(current.nextChunks + 1, MAX_TIMELINE_WINDOW_EXTENSION_CHUNKS),
        };
      });
    },
    onJumpTimelineToDate: async (targetDate) => {
      const parsed = new Date(`${targetDate}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) {
        return;
      }

      parsed.setHours(0, 0, 0, 0);
      setReferenceDate(parsed);
      setTimelineWindowExpansion(getDefaultTimelineWindowExpansion());
    },
    onSearchTimeline: async (criteria) => {
      setTimelineSearchCriteria(criteria);
    },
    onSearchList: async (criteria) => {
      setListSearchCriteria(criteria);
    },
    onChangeListStatusFilters: async (statuses) => {
      setListStatusFilters(statuses as ProjectMilestoneListRow['status'][]);
    },
    onOpenMilestonePage: async (milestoneId) => {
      navigate(`/og/${organizationCode}/projects/milestones/${encodeURIComponent(milestoneId)}${buildPmsMilestoneQueryString({
        pmsId: selectedProjectNumericId,
        view: selectedViewMode === 'list' ? 'list' : undefined,
      })}`);
    },
    onSelectMilestone: async (milestoneId) => {
      setSelectedTicketId(undefined);
      setSelectedMilestoneId(milestoneId);
    },
    onSelectTicket: async (ticketId) => {
      setSelectedMilestoneId(undefined);
      setSelectedTicketId(ticketId);
    },
    onCloseMilestonePanel: async () => {
      setSelectedMilestoneId(undefined);
    },
    onCloseTicketPanel: async () => {
      setSelectedTicketId(undefined);
    },
    onEditMilestone: async (milestoneId) => {
      if (!canManageMilestones) {
        return;
      }
      setSelectedMilestoneId(milestoneId);
    },
    onSubmitMilestonePanelEdit: async (milestoneId, values: ProjectMilestoneFormValues) => {
      if (!canManageMilestones) {
        return;
      }

      if (!selectedProjectNumericId) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const numericMilestoneId = Number(milestoneId);
      if (!Number.isFinite(numericMilestoneId) || numericMilestoneId <= 0) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const milestone = projectMilestones?.find((item) => item.milestoneId === numericMilestoneId);
      if (!milestone) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const existingTaskIds = (projectTasks ?? [])
        .filter((task) => task.milestoneId === numericMilestoneId)
        .map((task) => task.taskId);
      const requestedTaskIds = extractTaskIds(values.ticketIds);
      const addedTaskIds = requestedTaskIds.filter((taskId) => !existingTaskIds.includes(taskId));
      const removedTaskIds = existingTaskIds.filter((taskId) => !requestedTaskIds.includes(taskId));

      await updatePmsProjectMilestone({
        pmsId: selectedProjectNumericId,
        milestoneId: numericMilestoneId,
        name: values.name,
        description: values.description ?? '',
        startDate: toDateYmd(values.startDate),
        endDate: toDateYmd(values.endDate),
        statusColumnId: milestone.statusColumnId,
      });

      await Promise.all([
        ...addedTaskIds.map(async (taskId) => {
          await updatePmsTask({
            pmsId: selectedProjectNumericId,
            taskId,
            milestoneId: numericMilestoneId,
          });
        }),
        ...removedTaskIds.map(async (taskId) => {
          await updatePmsTask({
            pmsId: selectedProjectNumericId,
            taskId,
            milestoneId: null,
          });
        }),
      ]);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'ticket-detail', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-milestones', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectNumericId] }),
      ]);
    },
    onEditTicket: async (ticketId) => {
      setSelectedTicketId(ticketId);
    },
    onSubmitTicketPanelEdit: async (ticketId, values: ProjectMilestoneTicketFormValues) => {
      if (!selectedProjectNumericId) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const numericTicketId = Number(ticketId);
      if (!Number.isFinite(numericTicketId) || numericTicketId <= 0) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const task = projectTasks?.find((item) => item.taskId === numericTicketId);
      if (!task) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const nextPriority = values.priority ?? normalizePmsTaskPriority(task.priority);
      const nextStatusColumnId = toNumberOrUndefined(values.progressStatus) ?? task.statusColumnId;

      await updatePmsTask({
        pmsId: selectedProjectNumericId,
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
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'ticket-detail', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectNumericId] }),
      ]);
    },
    onQuickUpdateMilestoneDetailTicket: async (ticketId, values) => {
      if (!selectedProjectNumericId) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const numericTicketId = Number(ticketId);
      if (!Number.isFinite(numericTicketId) || numericTicketId <= 0) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const task = projectTasks?.find((item) => item.taskId === numericTicketId);
      if (!task) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const nextPriority = values.priority ?? normalizePmsTaskPriority(task.priority);
      const nextStatusColumnId = toNumberOrUndefined(values.progressStatus) ?? task.statusColumnId;

      await updatePmsTask({
        pmsId: selectedProjectNumericId,
        taskId: numericTicketId,
        title: task.title,
        description: task.description ?? '',
        type: task.type,
        priority: resolvePmsTaskPriorityCode(nextPriority),
        assigneeId: task.assigneeId,
        milestoneId: task.milestoneId,
        statusColumnId: nextStatusColumnId,
        orderNo: task.orderNo,
        lastMovedAt: task.lastMovedAt,
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'ticket-detail', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectNumericId] }),
      ]);
    },
    onAddTicketPanelComment: async (ticketId, payload) => {
      if (!selectedProjectNumericId) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const numericTicketId = Number(ticketId);
      if (!Number.isFinite(numericTicketId) || numericTicketId <= 0) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      await postPmsTicketComment({
        taskId: numericTicketId,
        message: payload.text,
      });

      await queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'ticket-detail', selectedProjectNumericId] });
    },
    onDeleteTicketPanel: async (ticketId) => {
      if (!selectedProjectNumericId) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      const numericTicketId = Number(ticketId);
      if (!Number.isFinite(numericTicketId) || numericTicketId <= 0) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      await deletePmsTask(selectedProjectNumericId, numericTicketId);

      setSelectedTicketId(undefined);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'ticket-detail', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', selectedProjectNumericId] }),
      ]);
    },
    onMoveTimelineMilestone: async (milestoneId, startDate, endDate) => {
      if (!canManageMilestones) {
        return;
      }

      if (!selectedProjectNumericId) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      await updatePmsProjectMilestone({
        pmsId: selectedProjectNumericId,
        milestoneId: Number(milestoneId),
        startDate,
        endDate,
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'ticket-detail', selectedProjectNumericId] }),
      ]);
    },
    onMoveTimelineTicket: async (ticketId, targetMilestoneId) => {
      if (!selectedProjectNumericId) {
        throw new Error(tMilestoneBrowser('actionFailed'));
      }

      await updatePmsTask({
        pmsId: selectedProjectNumericId,
        taskId: Number(ticketId),
        milestoneId: Number(targetMilestoneId),
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', selectedProjectNumericId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'ticket-detail', selectedProjectNumericId] }),
      ]);
    },
    onLoadMore: async () => {
      setVisibleCount((current) => current + MILESTONE_BROWSER_LIST_PAGE_SIZE);
    },
    onExportCsv: async () => {
      const csvContent = buildMilestoneCsv(filteredListSummaries);
      const now = new Date();
      downloadTextFile({
        content: csvContent,
        filename: `milestones-${formatMilestoneBrowserDateKey(now)}.csv`,
        mimeType: 'text/csv;charset=utf-8',
        includeUtf8Bom: true,
      });
    },
  });
};
