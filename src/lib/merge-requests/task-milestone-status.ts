export type TaskMilestoneStatus = 'not_started' | 'in_progress' | 'completed' | 'expired';

type TaskMilestoneStatusInput = {
  progressPercent: number;
  endDate?: string;
};

const toStartOfDayTimestamp = (value: Date) =>
  new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();

const parseDateOnly = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed;
};

export const getTaskMilestoneStatus = (
  input: TaskMilestoneStatusInput,
  now: Date = new Date(),
): TaskMilestoneStatus => {
  const endDate = parseDateOnly(input.endDate);
  if (endDate && toStartOfDayTimestamp(now) > toStartOfDayTimestamp(endDate)) {
    return 'expired';
  }

  if (input.progressPercent >= 100) {
    return 'completed';
  }

  if (input.progressPercent > 0) {
    return 'in_progress';
  }

  return 'not_started';
};

export const getTaskMilestoneStatusLabel = (status: TaskMilestoneStatus) => {
  switch (status) {
    case 'expired':
      return '만료됨';
    case 'completed':
      return '진행완료';
    case 'in_progress':
      return '진행중';
    case 'not_started':
    default:
      return '시작전';
  }
};
