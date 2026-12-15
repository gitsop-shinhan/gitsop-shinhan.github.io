type RequestedProjectVisibilityInput = {
  requestedStatus: 'approved' | 'pending' | 'rejected' | 'cancelled';
  createdAt?: string;
  nowTimestamp: number;
};

const normalizeRequestedProjectStatus = (status: string) => {
  return status.trim().toUpperCase();
};

const getOneCalendarMonthAgoTimestamp = (nowTimestamp: number) => {
  const now = new Date(nowTimestamp);
  const cutoff = new Date(nowTimestamp);
  const targetDay = now.getDate();

  cutoff.setDate(1);
  cutoff.setMonth(cutoff.getMonth() - 1);

  const lastDayOfTargetMonth = new Date(
    cutoff.getFullYear(),
    cutoff.getMonth() + 1,
    0,
  ).getDate();

  cutoff.setDate(Math.min(targetDay, lastDayOfTargetMonth));

  return cutoff.getTime();
};

export const shouldIncludeRequestedProject = ({
  requestedStatus,
  createdAt,
  nowTimestamp,
}: RequestedProjectVisibilityInput) => {
  if (requestedStatus === 'cancelled') {
    return false;
  }

  if (requestedStatus !== 'approved') {
    return true;
  }

  const createdTimestamp = Date.parse(createdAt ?? '');
  if (Number.isNaN(createdTimestamp)) {
    return true;
  }

  return createdTimestamp >= getOneCalendarMonthAgoTimestamp(nowTimestamp);
};

export const canAccessRequestedProjectDetail = (status: string) => {
  const normalizedStatus = normalizeRequestedProjectStatus(status);

  return normalizedStatus === 'PENDING'
    || normalizedStatus === 'APPROVED'
    || normalizedStatus === 'CREATED'
    || normalizedStatus === 'CR';
};
