import type {
  ProjectTaskListFilterOption,
  ProjectTaskListFilters,
  ProjectTaskRow,
  ProjectTaskSearchCriteria,
} from '@/components/projects/project-task-list-screen/types';

const matchesKeyword = (
  normalizedKeyword: string,
  target: string,
) => target.toLowerCase().includes(normalizedKeyword);

const compareText = (left: string, right: string) => {
  return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
};

const normalizeSearchText = (value: string | undefined) => {
  return value?.trim().toLowerCase() ?? '';
};

export const EMPTY_TASK_LIST_FILTERS: ProjectTaskListFilters = {
  projectName: [],
  taskType: [],
  priority: [],
  progressStatus: [],
};

export const createProjectTaskFilterOptions = (
  rows: ProjectTaskRow[],
): ProjectTaskListFilterOption[] => {
  return [...new Set(rows.map((row) => row.projectName))]
    .map((projectName) => ({ value: projectName, label: projectName }));
};

export const buildProjectTaskSearchSuggestions = (
  values: Array<string | undefined>,
) => {
  return Array.from(
    new Set(
      values
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ).sort(compareText);
};

export const matchesProjectTaskSearchCriteria = (
  row: ProjectTaskRow,
  criteria: ProjectTaskSearchCriteria,
) => {
  const projectNameQuery = normalizeSearchText(criteria.projectName);
  if (projectNameQuery && !matchesKeyword(projectNameQuery, row.projectName)) {
    return false;
  }

  const taskNameQuery = normalizeSearchText(criteria.taskName);
  if (taskNameQuery && !matchesKeyword(taskNameQuery, `${row.taskName} ${row.taskCode}`)) {
    return false;
  }

  const assigneeQuery = normalizeSearchText(criteria.assignee);
  if (assigneeQuery && !matchesKeyword(assigneeQuery, row.assignee.name)) {
    return false;
  }

  const progressStatusQuery = normalizeSearchText(criteria.progressStatus);
  if (progressStatusQuery && !matchesKeyword(progressStatusQuery, row.progressStatusLabel)) {
    return false;
  }

  return true;
};
