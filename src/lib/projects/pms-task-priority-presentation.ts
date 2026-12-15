import type { ShiTagBasicStatusTone } from '@/components/common/shi-tag/basic-status';

const normalizePmsTaskPriority = (priority: string | undefined) => {
  const normalized = priority?.trim().toUpperCase() ?? '';

  if (normalized.startsWith('P1') || normalized.startsWith('P2') || normalized.includes('HIGH')) {
    return 'high';
  }

  if (normalized.startsWith('P3') || normalized.includes('MEDIUM')) {
    return 'medium';
  }

  return 'low';
};

export const resolvePmsTaskPriorityTone = (
  priority: string | undefined,
): ShiTagBasicStatusTone => {
  switch (normalizePmsTaskPriority(priority)) {
    case 'high':
      return 'red';
    case 'medium':
      return 'green';
    case 'low':
    default:
      return 'blue';
  }
};
