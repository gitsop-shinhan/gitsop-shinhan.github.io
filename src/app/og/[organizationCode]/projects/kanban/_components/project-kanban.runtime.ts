import {
  fetchPmsProjectColumns,
  fetchPmsProjectMembers,
  fetchPmsProjectMilestones,
  fetchPmsProjects,
  fetchPmsProjectTaskDetail,
  fetchPmsProjectTasks,
  type PmsTaskItem,
} from '@/services/pms-api';

export const fetchProjectKanbanProjects = async () => {
  return fetchPmsProjects();
};

export const fetchProjectKanbanTasks = async (pmsId: number) => {
  return fetchPmsProjectTasks(pmsId);
};

export const fetchProjectKanbanColumns = async (pmsId: number) => {
  return fetchPmsProjectColumns(pmsId);
};

export const fetchProjectKanbanMembers = async (pmsId: number) => {
  return fetchPmsProjectMembers(pmsId);
};

export const fetchProjectKanbanMilestones = async (pmsId: number) => {
  return fetchPmsProjectMilestones(pmsId);
};

export const fetchProjectKanbanTaskDetail = async (input: {
  pmsId: number;
  taskId: number;
}): Promise<PmsTaskItem> => {
  return fetchPmsProjectTaskDetail(input.pmsId, input.taskId);
};

export const resolveProjectKanbanErrorMessage = (input: {
  projectError?: unknown;
  columnError?: unknown;
  taskError?: unknown;
  fallbackMessage: string;
}) => {
  const sourceError = input.projectError ?? input.columnError ?? input.taskError;
  if (!sourceError) {
    return undefined;
  }

  return sourceError instanceof Error ? sourceError.message : input.fallbackMessage;
};
