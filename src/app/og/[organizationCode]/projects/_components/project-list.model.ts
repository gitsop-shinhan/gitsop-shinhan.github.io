import type {
  PmsAllProjectRow,
  PmsProjectRow,
  PmsProjectTabKey,
  PmsRequestedProjectAction,
  PmsRequestedProjectRow,
  ProjectListSearchCriteria,
} from '@/components/projects/project-list-screen/types';
import { resolveProjectLifecycleStatusFromDates } from '@/lib/projects/project-lifecycle-status';
import { shouldIncludeRequestedProject } from '@/lib/projects/requested-project-visibility';
import { formatDateOnlyWithDots, getRelativeTime } from '@/lib/utils/date';
import type { PmsProjectItem } from '@/services/pms-api';

export const PROJECT_LIST_PAGE_SIZE = 10;

type ProjectListTranslateFn = (
  key: string,
  values?: Record<string, string | number | Date>,
) => string;

type RelativeTimeTranslateFn = (key: string, params?: Record<string, number>) => string;

const statusSortWeight: Record<PmsAllProjectRow['status'], number> = {
  in_progress: 0,
  scheduled: 1,
  completed: 2,
};

const compareProjectIdAscending = (left: string, right: string) => {
  return left.localeCompare(right, undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};

const compareNaturalText = (left: string, right: string) => {
  return left.localeCompare(right, undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};

const normalizeProjectText = (value: string | undefined) => {
  return value?.trim() ?? '';
};

const isSameProjectText = (left: string, right: string) => {
  if (!left || !right) {
    return false;
  }

  return left.localeCompare(right, undefined, {
    sensitivity: 'base',
  }) === 0;
};

const buildProjectRowFallbackCode = (
  project: Pick<PmsProjectItem, 'pmsId'>,
  preferredCode?: string,
) => {
  if (project.pmsId > 0) {
    return `PMS-${project.pmsId}`;
  }

  return preferredCode || '-';
};

const resolveProjectRowName = (project: PmsProjectItem) => {
  const projectName = normalizeProjectText(project.pmsName);
  const projectCode = normalizeProjectText(project.pmsCode);

  if (projectName && (!projectCode || !isSameProjectText(projectName, projectCode))) {
    return projectName;
  }

  const requestTitle = normalizeProjectText(project.title);
  if (requestTitle && (!projectCode || !isSameProjectText(requestTitle, projectCode))) {
    return requestTitle;
  }

  if (projectName) {
    return projectName;
  }

  if (projectCode) {
    return projectCode;
  }

  return buildProjectRowFallbackCode(project);
};

const resolveProjectRowCode = (project: PmsProjectItem) => {
  const projectCode = normalizeProjectText(project.pmsCode);
  if (projectCode) {
    return projectCode;
  }

  const projectName = normalizeProjectText(project.pmsName);
  if (projectName) {
    return projectName;
  }

  return buildProjectRowFallbackCode(project);
};

const buildProjectRowKeySuffix = (project: PmsProjectItem) => {
  return project.pmsId || resolveProjectRowCode(project);
};

const buildAllProjectRowKey = (project: PmsProjectItem) => {
  return `project-${buildProjectRowKeySuffix(project)}`;
};

const buildRequestedProjectRowKey = (project: PmsProjectItem) => {
  return `request-${buildProjectRowKeySuffix(project)}`;
};

export const resolveProjectTab = (
  tabValue: string | null,
  canManageProjects: boolean,
): PmsProjectTabKey => {
  if (!canManageProjects) {
    return 'all';
  }

  return tabValue === 'requested' ? 'requested' : 'all';
};

export const normalizeIsoDate = (value: string | undefined) => {
  if (!value || value === '-') {
    return undefined;
  }

  const normalized = value.trim().replace(/\./g, '-').slice(0, 10);
  const timestamp = Date.parse(normalized);
  if (Number.isNaN(timestamp)) {
    return undefined;
  }

  return normalized;
};

const normalizeSearchText = (value: string | undefined) => {
  return value?.trim().toLowerCase() ?? '';
};

export const isApprovedProjectStatus = (status: string) => {
  const normalized = status.trim().toUpperCase();
  return normalized === 'APPROVED' || normalized === 'CREATED' || normalized === 'CR';
};

export const mapRequestedProjectStatus = (status: string): PmsRequestedProjectRow['requestedStatus'] => {
  const normalized = status.trim().toUpperCase();

  if (normalized === 'APPROVED' || normalized === 'CREATED' || normalized === 'CR') {
    return 'approved';
  }

  if (
    normalized === 'CANCELLED'
    || normalized === 'CANCELED'
    || normalized === 'CLOSED'
    || normalized === 'C'
    || normalized.includes('CANCEL')
  ) {
    return 'cancelled';
  }

  if (normalized.includes('REJECT')) {
    return 'rejected';
  }

  return 'pending';
};

const mapProjectLifecycleStatus = (
  project: PmsProjectItem,
  nowTimestamp: number,
): PmsAllProjectRow['status'] => {
  return resolveProjectLifecycleStatusFromDates({
    startDate: project.startDate,
    endDate: project.endDate,
    nowTimestamp,
  });
};

export const matchesProjectSearchCriteria = (
  row: PmsProjectRow,
  criteria: ProjectListSearchCriteria,
) => {
  const projectNameQuery = normalizeSearchText(criteria.projectName);
  if (projectNameQuery && !row.projectName.toLowerCase().includes(projectNameQuery)) {
    return false;
  }

  const projectIdQuery = normalizeSearchText(criteria.projectId);
  if (projectIdQuery && !row.projectId.toLowerCase().includes(projectIdQuery)) {
    return false;
  }

  if (criteria.startDate) {
    const startDateValue = normalizeIsoDate(row.startDateValue ?? row.startDate);
    if (startDateValue !== criteria.startDate) {
      return false;
    }
  }

  if (criteria.endDate) {
    const endDateValue = normalizeIsoDate(row.endDateValue ?? row.endDate);
    if (endDateValue !== criteria.endDate) {
      return false;
    }
  }

  return true;
};

export const buildUniqueProjectSuggestions = (values: Array<string | undefined>) => {
  return Array.from(
    new Set(
      values
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value && value !== '-')),
    ),
  ).sort(compareNaturalText);
};

export const buildAllProjectRows = (
  projectItems: PmsProjectItem[],
  nowTimestamp: number,
) => {
  return projectItems
    .filter((project) => isApprovedProjectStatus(project.status))
    .map<PmsAllProjectRow>((project) => {
      const projectId = resolveProjectRowCode(project);
      const projectName = resolveProjectRowName(project);

      return {
        key: buildAllProjectRowKey(project),
        pmsId: project.pmsId || undefined,
        projectId,
        projectName,
        status: mapProjectLifecycleStatus(project, nowTimestamp),
        startDate: project.startDate || '-',
        endDate: project.endDate || '-',
        startDateValue: normalizeIsoDate(project.startDate),
        endDateValue: normalizeIsoDate(project.endDate),
      };
    })
    .sort((left, right) => {
      const statusDiff = statusSortWeight[left.status] - statusSortWeight[right.status];
      if (statusDiff !== 0) {
        return statusDiff;
      }

      return compareProjectIdAscending(left.projectId, right.projectId);
    });
};

export const buildRequestedProjectRows = (
  projectItems: PmsProjectItem[],
  nowTimestamp: number,
  tList: ProjectListTranslateFn,
  tCommon: RelativeTimeTranslateFn,
) => {
  return projectItems
    .flatMap<PmsRequestedProjectRow>((project) => {
      const requestedStatus = mapRequestedProjectStatus(project.status);
      if (!shouldIncludeRequestedProject({
        requestedStatus,
        createdAt: project.createdAt,
        nowTimestamp,
      })) {
        return [];
      }

      const actionType: PmsRequestedProjectAction | undefined = requestedStatus === 'pending'
        ? 'cancel_request'
        : requestedStatus === 'rejected'
          ? 'view_reason'
          : undefined;
      const relativeRequestedAt = getRelativeTime(project.createdAt ?? '', tCommon);
      const requestedAtLabel = relativeRequestedAt === '-'
        ? '-'
        : `${relativeRequestedAt} ${tList('requestedTimeSuffix')}`;
      const projectId = resolveProjectRowCode(project);
      const projectName = resolveProjectRowName(project);

      return [{
        key: buildRequestedProjectRowKey(project),
        pmsId: project.pmsId || undefined,
        projectId,
        projectName,
        requestedStatus,
        startDate: requestedStatus === 'approved'
          ? formatDateOnlyWithDots(project.startDate)
          : undefined,
        endDate: requestedStatus === 'approved'
          ? formatDateOnlyWithDots(project.endDate)
          : undefined,
        startDateValue: requestedStatus === 'approved'
          ? normalizeIsoDate(project.startDate)
          : undefined,
        endDateValue: requestedStatus === 'approved'
          ? normalizeIsoDate(project.endDate)
          : undefined,
        requestedAtLabel: requestedStatus === 'approved' ? undefined : requestedAtLabel,
        actionType,
      }];
    })
    .filter((row) => row.requestedStatus !== 'cancelled');
};

export const findRequestedProjectByRow = (
  row: PmsRequestedProjectRow,
  projectItems: PmsProjectItem[],
) => {
  return projectItems.find((project) => buildRequestedProjectRowKey(project) === row.key);
};
