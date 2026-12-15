import type {
  ProjectTaskPriority,
  ProjectTaskProgressStatus,
} from './types';
import { resolvePmsTaskPriorityTone } from '../../../lib/projects/pms-task-priority-presentation.ts';
import type { ShiTagBasicStatusTone } from '@/components/common/shi-tag/basic-status';

export const getProjectTaskPriorityTone = (
  priority: ProjectTaskPriority,
): ShiTagBasicStatusTone => {
  return resolvePmsTaskPriorityTone(priority);
};

export const getProjectTaskProgressTone = (
  progressStatus: ProjectTaskProgressStatus,
): ShiTagBasicStatusTone => {
  switch (progressStatus) {
    case 'completed':
    case 'in_progress':
    case 'not_started':
    default:
      return 'darkneutral';
  }
};

export const getProjectTaskAvatarLabel = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed || trimmed === '-') {
    return '?';
  }

  return trimmed.slice(0, 1).toUpperCase();
};
