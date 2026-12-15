export const PROJECT_TASK_TYPE_CODES = ['TASK', 'BUG', 'EPIC'] as const;

export type ProjectTaskTypeCode = typeof PROJECT_TASK_TYPE_CODES[number];

export const normalizeProjectTaskTypeCode = (
  value?: string | null,
): ProjectTaskTypeCode => {
  const normalized = value?.trim().toUpperCase() ?? '';

  if (normalized === 'BUG') {
    return 'BUG';
  }

  if (
    normalized === 'EPIC'
    || normalized === 'REQUIREMENT'
    || normalized === 'REQ'
    || normalized === 'STORY'
  ) {
    return 'EPIC';
  }

  return 'TASK';
};
