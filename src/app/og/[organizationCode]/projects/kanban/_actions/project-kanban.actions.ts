'use client';

import {
  createProjectKanbanScreenActions,
  type ProjectKanbanScreenActions,
} from '@/components/projects/project-kanban-screen/actions';
import type { CreateProjectKanbanPageActionsOptions } from './project-kanban-action.types';
import { createProjectKanbanBoardActionOverrides } from './project-kanban-board.actions';
import { createProjectKanbanTaskActionOverrides } from './project-kanban-task.actions';

export const createProjectKanbanPageActions = (
  options: CreateProjectKanbanPageActionsOptions,
): ProjectKanbanScreenActions => {
  return createProjectKanbanScreenActions({
    ...createProjectKanbanTaskActionOverrides(options),
    ...createProjectKanbanBoardActionOverrides(options),
  });
};
