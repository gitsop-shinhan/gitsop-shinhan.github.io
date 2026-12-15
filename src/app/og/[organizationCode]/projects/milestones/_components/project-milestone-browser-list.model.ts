import type {
  ProjectMilestoneListRow,
  ProjectMilestoneListSearchCriteria,
} from '@/components/projects/project-milestone-browser-screen/types';
import type { MilestoneSummary } from '@/lib/projects/milestone-model';

export const MILESTONE_BROWSER_LIST_PAGE_SIZE = 8;

const compareNaturalText = (left: string, right: string) => {
  return left.localeCompare(right, undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};

export const formatMilestoneBrowserDateKey = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const normalizeSearchText = (value: string | undefined) => {
  return value?.trim().toLowerCase() ?? '';
};

const buildUniqueSuggestions = (values: Array<string | undefined>) => {
  return Array.from(
    new Set(
      values
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value && value !== '-')),
    ),
  ).sort(compareNaturalText);
};

export const matchesMilestoneListSearchCriteria = (
  summary: MilestoneSummary,
  criteria: ProjectMilestoneListSearchCriteria,
) => {
  const milestoneNameQuery = normalizeSearchText(criteria.milestoneName);
  if (
    milestoneNameQuery
    && !summary.milestone.name.toLowerCase().includes(milestoneNameQuery)
  ) {
    return false;
  }

  const milestoneIdQuery = normalizeSearchText(criteria.milestoneId);
  if (
    milestoneIdQuery
    && !`${summary.milestone.id} ${summary.milestone.code}`.toLowerCase().includes(milestoneIdQuery)
  ) {
    return false;
  }

  return true;
};

export const buildMilestoneListSearchSuggestions = (
  summaries: MilestoneSummary[],
) => {
  return {
    milestoneNames: buildUniqueSuggestions(summaries.map((summary) => summary.milestone.name)),
    milestoneIds: buildUniqueSuggestions(
      summaries.flatMap((summary) => [summary.milestone.id, summary.milestone.code]),
    ),
  };
};

export const buildVisibleMilestoneListRows = (
  summaries: MilestoneSummary[],
  visibleCount: number,
): ProjectMilestoneListRow[] => {
  return summaries.slice(0, visibleCount).map((summary) => ({
    key: summary.milestone.id,
    milestoneId: summary.milestone.id,
    name: summary.milestone.name,
    startDate: summary.milestone.startDate,
    endDate: summary.milestone.endDate,
    status: summary.status,
    ticketCount: summary.ticketCount,
    progressPercent: summary.progressPercent,
  }));
};
