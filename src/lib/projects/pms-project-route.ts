import { canAccessRequestedProjectDetail } from './requested-project-visibility';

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

export const parsePmsProjectRouteParam = (value: string) => {
  const trimmedValue = value.trim();
  if (!/^\d+$/.test(trimmedValue)) {
    return undefined;
  }

  return toPositiveInteger(trimmedValue);
};

export type PmsProjectClientPageErrorReason = 'invalidRoute' | 'inaccessibleProject';

const canAccessClientProjectPage = (status: string) => {
  return canAccessRequestedProjectDetail(status);
};

export const resolvePmsProjectClientPageState = (input: {
  rawPmsId: string;
  detailStatus?: string;
}) => {
  const pmsId = parsePmsProjectRouteParam(input.rawPmsId);
  if (!pmsId) {
    return {
      pmsId: undefined,
      canAccessPage: false,
      errorReason: 'invalidRoute' as const,
    };
  }

  if (input.detailStatus && !canAccessClientProjectPage(input.detailStatus)) {
    return {
      pmsId,
      canAccessPage: false,
      errorReason: 'inaccessibleProject' as const,
    };
  }

  return {
    pmsId,
    canAccessPage: true,
    errorReason: undefined,
  };
};

export const buildProjectDetailPath = (organizationCode: string, pmsId: number) => {
  return `/og/${organizationCode}/projects/${encodeURIComponent(String(pmsId))}`;
};

export const buildProjectEditPath = (organizationCode: string, pmsId: number) => {
  return `${buildProjectDetailPath(organizationCode, pmsId)}/edit`;
};
