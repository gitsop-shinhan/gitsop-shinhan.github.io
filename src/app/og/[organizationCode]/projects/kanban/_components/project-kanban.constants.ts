import type { ProjectTaskCreateFormValues } from '@/components/projects/project-task-create-screen/types';
import type { ProjectKanbanCard } from '@/components/projects/project-kanban-screen/types';
import { MAX_KANBAN_BOARD_COUNT } from '@/lib/constants/kanban';
import type { PmsTaskItem } from '@/services/pms-api';

export const NO_PROJECT_KEY = '__none__';
export const DEFAULT_FILTER_KEY = 'created_desc';
export const DEFAULT_VISIBLE_CARD_COUNT = 4;
export const LOAD_MORE_STEP = 4;
export const MAX_KANBAN_COLUMN_COUNT = MAX_KANBAN_BOARD_COUNT;
export const MAX_COLUMN_TITLE_LENGTH = 20;

export type ProjectKanbanTranslateFn = (
  key: string,
  values?: Record<string, string | number | Date>,
) => string;

export type ProjectKanbanSortKey =
  | 'created_desc'
  | 'created_asc'
  | 'priority_desc'
  | 'priority_asc';

export type ProjectKanbanCardEntry = {
  task: PmsTaskItem;
  card: ProjectKanbanCard;
};

export type ProjectKanbanTaskEditState = {
  taskId: number;
  initialValues: Partial<ProjectTaskCreateFormValues>;
};
