'use client';

import type { QueryClient } from '@tanstack/react-query';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { ProjectKanbanScreenActions } from '@/components/projects/project-kanban-screen/actions';
import type { ProjectTaskCreateFormValues } from '@/components/projects/project-task-create-screen/types';
import type { PmsKanbanColumnItem, PmsTaskItem } from '@/services/pms-api';
import type {
  ProjectKanbanCardEntry,
  ProjectKanbanSortKey,
  ProjectKanbanTaskEditState,
  ProjectKanbanTranslateFn,
} from '../_components/project-kanban.model';

export type ProjectKanbanToastApi = {
  success: (content: string) => unknown;
};

export type CreateProjectKanbanPageActionsOptions = {
  cardEntryByKey: Map<string, ProjectKanbanCardEntry>;
  columnItems: PmsKanbanColumnItem[];
  draftBoardTitle: string;
  editingColumnTitle: string;
  isDraftBoardOpen: boolean;
  messageApi: ProjectKanbanToastApi;
  queryClient: QueryClient;
  selectedProjectId?: number;
  selectedTask?: PmsTaskItem;
  setDraftBoardTitle: Dispatch<SetStateAction<string>>;
  setEditingColumnId: Dispatch<SetStateAction<number | undefined>>;
  setEditingColumnTitle: Dispatch<SetStateAction<string>>;
  setIsBoardCreating: Dispatch<SetStateAction<boolean>>;
  setIsCardMovePending: Dispatch<SetStateAction<boolean>>;
  setIsDraftBoardOpen: Dispatch<SetStateAction<boolean>>;
  setMovingCardKey: Dispatch<SetStateAction<string | undefined>>;
  setSelectedCardKey: Dispatch<SetStateAction<string | undefined>>;
  setSelectedFilterKey: Dispatch<SetStateAction<ProjectKanbanSortKey>>;
  setSelectedProjectKey: Dispatch<SetStateAction<string>>;
  setTaskCreateInitialValues: Dispatch<SetStateAction<Partial<ProjectTaskCreateFormValues> | undefined>>;
  setTaskEditState: Dispatch<SetStateAction<ProjectKanbanTaskEditState | undefined>>;
  setVisibleCardCountByColumn: Dispatch<SetStateAction<Record<string, number>>>;
  tKanban: ProjectKanbanTranslateFn;
  taskCreateCancelHandlerRef: MutableRefObject<(() => void) | null>;
  taskEditCancelHandlerRef: MutableRefObject<(() => void) | null>;
};

export type ProjectKanbanActionOverrides = Partial<ProjectKanbanScreenActions>;
