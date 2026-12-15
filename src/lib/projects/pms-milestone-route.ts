type SearchParamReader = {
  get: (name: string) => string | null;
};

export type ParsedPmsMilestoneRoute = {
  explicitPmsId?: number;
  routeMilestoneId?: number;
  shouldTryApi: boolean;
};

const toPositiveInteger = (value: string | null | number | undefined) => {
  if (value == null || value === '') {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.floor(parsed);
};

export const parsePmsMilestoneRoute = (
  routeMilestoneId: string,
  searchParams: SearchParamReader,
): ParsedPmsMilestoneRoute => {
  const explicitPmsId = toPositiveInteger(searchParams.get('pmsId'));
  const numericMilestoneId = toPositiveInteger(routeMilestoneId);

  return {
    explicitPmsId,
    routeMilestoneId: numericMilestoneId,
    shouldTryApi: Boolean(explicitPmsId || numericMilestoneId),
  };
};

export const buildPmsMilestoneQueryString = (input?: {
  pmsId?: number;
  view?: 'timeline' | 'list';
}) => {
  const searchParams = new URLSearchParams();
  if (input?.pmsId) {
    searchParams.set('pmsId', String(input.pmsId));
  }
  if (input?.view === 'list') {
    searchParams.set('view', 'list');
  }

  const serialized = searchParams.toString();
  return serialized ? `?${serialized}` : '';
};

export const buildPmsMilestoneDetailPath = (
  organizationCode: string,
  milestoneId: string | number,
) => {
  return `/og/${organizationCode}/projects/milestones/${encodeURIComponent(String(milestoneId))}`;
};
