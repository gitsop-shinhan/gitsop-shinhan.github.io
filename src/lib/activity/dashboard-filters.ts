import { normalizeActivityToken } from '@/lib/activity/feed';
import type { ReviewThread } from '@/types/review';

export type DashboardActivityPrimaryTabKey =
  | 'all'
  | 'git'
  | 'project';

export type DashboardActivitySecondaryFilterKey =
  | 'all'
  | 'mr'
  | 'pipeline'
  | 'branch'
  | 'security'
  | 'comment'
  | 'task'
  | 'milestone';

type FilterInput = {
  primaryTab: DashboardActivityPrimaryTabKey;
  secondaryFilter?: DashboardActivitySecondaryFilterKey;
};

const SETTINGS_EVENT_PREFIXES = ['GROUP_', 'TAG_', 'REPOSITORY_'];

const getLatestReview = (thread: ReviewThread) => thread.reviews[thread.reviews.length - 1];

const getNormalizedEventCode = (thread: ReviewThread) => (
  normalizeActivityToken(getLatestReview(thread)?.reviewText?.type)
);

const isCommentEvent = (eventCode: string) => eventCode.includes('COMMENT');

const isSecurityEvent = (eventCode: string) => eventCode.includes('SECURITY');

const isPipelineEvent = (eventCode: string) => eventCode.includes('PIPELINE');

const isBranchEvent = (eventCode: string) => (
  eventCode.includes('BRANCH')
  || eventCode.includes('COMMIT')
  || eventCode === 'COMMITS_PUSHED'
  || eventCode.includes('REBASE')
  || eventCode.includes('CONFLICT')
);

const isMergeRequestEvent = (eventCode: string) => eventCode.includes('MR');

const isTaskEvent = (eventCode: string) => (
  eventCode.includes('TICKET')
  || eventCode.includes('TASK')
  || eventCode.includes('ISSUE')
  || eventCode.includes('PROJECT_CARD')
);

const isMilestoneEvent = (eventCode: string) => eventCode.includes('MILESTONE');

const isProjectCommentEvent = (eventCode: string) => (
  eventCode.includes('TICKET_COMMENT')
  || eventCode.includes('ISSUE_COMMENT')
);

const isSettingsEvent = (eventCode: string) => SETTINGS_EVENT_PREFIXES.some((prefix) => eventCode.startsWith(prefix));

const matchesSecondaryFilter = (
  thread: ReviewThread,
  secondaryFilter: DashboardActivitySecondaryFilterKey,
) => {
  const eventCode = getNormalizedEventCode(thread);

  if (!secondaryFilter || secondaryFilter === 'all') {
    return true;
  }

  if (secondaryFilter === 'mr') {
    return isMergeRequestEvent(eventCode);
  }
  if (secondaryFilter === 'pipeline') {
    return isPipelineEvent(eventCode);
  }
  if (secondaryFilter === 'branch') {
    return isBranchEvent(eventCode);
  }
  if (secondaryFilter === 'security') {
    return isSecurityEvent(eventCode);
  }
  if (secondaryFilter === 'comment') {
    return isCommentEvent(eventCode);
  }
  if (secondaryFilter === 'task') {
    return isTaskEvent(eventCode);
  }
  if (secondaryFilter === 'milestone') {
    return isMilestoneEvent(eventCode);
  }

  return true;
};

const matchesPrimaryTab = (
  thread: ReviewThread,
  primaryTab: DashboardActivityPrimaryTabKey,
) => {
  const eventCode = getNormalizedEventCode(thread);

  if (primaryTab === 'all') {
    return true;
  }

  if (primaryTab === 'git') {
    return (
      !isTaskEvent(eventCode)
      && !isMilestoneEvent(eventCode)
      && !isSettingsEvent(eventCode)
    );
  }

  if (primaryTab === 'project') {
    return isTaskEvent(eventCode) || isMilestoneEvent(eventCode) || isProjectCommentEvent(eventCode);
  }

  return true;
};

export const filterDashboardActivityThreads = (
  threads: ReviewThread[],
  input: FilterInput,
) => (
  threads.filter((thread) => (
    matchesPrimaryTab(thread, input.primaryTab)
    && matchesSecondaryFilter(thread, input.secondaryFilter ?? 'all')
  ))
);
