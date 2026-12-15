type SearchParamReader = {
  get: (name: string) => string | null;
};

export type PmsTaskListToast = 'created';

export type ParsedPmsTicketRoute = {
  explicitPmsId?: number;
  explicitTaskId?: number;
  explicitMrInfoSeq?: number;
  routeTaskId?: number;
  shouldTryApi: boolean;
};

const PMS_TASK_LIST_TOAST_VALUES = new Set<PmsTaskListToast>(['created']);

export const toPositiveInteger = (value: string | null | number | undefined) => {
  if (value == null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

export const parsePmsTicketRoute = (
  routeTicketId: string,
  searchParams: SearchParamReader,
): ParsedPmsTicketRoute => {
  const explicitPmsId = toPositiveInteger(searchParams.get('pmsId'));
  const explicitTaskId = toPositiveInteger(searchParams.get('taskId'));
  const explicitMrInfoSeq = toPositiveInteger(searchParams.get('mrInfoSeq'));
  const routeTaskId = toPositiveInteger(routeTicketId);

  return {
    explicitPmsId,
    explicitTaskId,
    explicitMrInfoSeq,
    routeTaskId,
    shouldTryApi: Boolean(explicitTaskId || routeTaskId),
  };
};

export const buildPmsTicketQueryString = (input?: {
  pmsId?: number;
  taskId?: number;
  mrInfoSeq?: number;
}) => {
  const searchParams = new URLSearchParams();
  if (input?.pmsId) {
    searchParams.set('pmsId', String(input.pmsId));
  }
  if (input?.taskId) {
    searchParams.set('taskId', String(input.taskId));
  }
  if (input?.mrInfoSeq) {
    searchParams.set('mrInfoSeq', String(input.mrInfoSeq));
  }

  const serialized = searchParams.toString();
  return serialized ? `?${serialized}` : '';
};

export const resolvePmsTaskListToast = (
  searchParams: SearchParamReader,
): PmsTaskListToast | null => {
  const toast = searchParams.get('toast');

  if (toast && PMS_TASK_LIST_TOAST_VALUES.has(toast as PmsTaskListToast)) {
    return toast as PmsTaskListToast;
  }

  return null;
};

export const buildPmsTaskListPath = (
  organizationCode: string,
  options?: { toast?: PmsTaskListToast },
) => {
  const searchParams = new URLSearchParams();
  if (options?.toast) {
    searchParams.set('toast', options.toast);
  }

  const serialized = searchParams.toString();
  const basePath = `/og/${organizationCode}/projects/tasks`;
  return serialized ? `${basePath}?${serialized}` : basePath;
};

export const buildPmsTaskDetailPath = (
  organizationCode: string,
  taskId: string | number,
) => {
  return `${buildPmsTaskListPath(organizationCode)}/${encodeURIComponent(String(taskId))}`;
};

export const buildPmsTaskEditPath = (
  organizationCode: string,
  taskId: string | number,
) => {
  return `${buildPmsTaskDetailPath(organizationCode, taskId)}/edit`;
};
