import type { GetUserActivityQueryParams } from '@gitsop/api-sdk';
import type {
  DashboardActivityPrimaryTabKey,
  DashboardActivitySecondaryFilterKey,
} from '@/lib/activity/dashboard-filters';

const GIT_ACTIVITY_OBJECTS_BY_FILTER: Partial<Record<DashboardActivitySecondaryFilterKey, readonly string[]>> = {
  mr: ['MR'],
  pipeline: ['PIPELINE'],
  branch: ['BRANCH'],
  security: ['SECURITY'],
  comment: ['COMMENT', 'DIFFCOMMENT', 'DIFF_COMMENT'],
};

const PROJECT_ACTIVITY_OBJECTS_BY_FILTER: Partial<Record<DashboardActivitySecondaryFilterKey, readonly string[]>> = {
  task: ['TICKET'],
  milestone: ['MILESTONE'],
  comment: ['TICKET_COMMENT'],
};

type BuildDashboardActivityScopeQueryInput = {
  primaryTab: DashboardActivityPrimaryTabKey;
  secondaryFilter?: DashboardActivitySecondaryFilterKey;
  currentUserId?: string;
};

const toQueryValue = (value?: string) => value?.trim() || undefined;
const toObjectQuery = (values?: readonly string[]) => values?.join(',') || undefined;

export const buildDashboardActivityScopeQuery = ({
  primaryTab,
  secondaryFilter,
  currentUserId,
}: BuildDashboardActivityScopeQueryInput): GetUserActivityQueryParams => {
  const query: GetUserActivityQueryParams = {
    userId: toQueryValue(currentUserId),
  };

  if (primaryTab === 'git') {
    query.object = toObjectQuery(GIT_ACTIVITY_OBJECTS_BY_FILTER[secondaryFilter ?? 'all']);
    return query;
  }

  if (primaryTab === 'project') {
    query.object = toObjectQuery(PROJECT_ACTIVITY_OBJECTS_BY_FILTER[secondaryFilter ?? 'all']);
    return query;
  }

  return query;
};
