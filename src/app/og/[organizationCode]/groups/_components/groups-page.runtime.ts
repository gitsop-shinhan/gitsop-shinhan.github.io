import { getRelativeTime } from '@/lib/utils/date';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';
import { getApiClient, updateProjectCreateCancelCancelId } from '@/services/apis';
import type { NormalizedProject } from '@/types/project';

export { buildGroupsSearchHref, buildGroupsTabHref } from './groups-page.query.runtime';

export const PAGE_SIZE_FOR_GROUPS = 10;

export const parseGroupsPageParam = (value: string | null) => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
};

export const decodeGroupPathParam = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export const buildGroupsPageHref = (input: {
  pathname: string;
  searchParams: { toString(): string };
  nextPage: number;
}) => {
  const nextSearchParams = new URLSearchParams(input.searchParams.toString());

  if (input.nextPage <= 1) {
    nextSearchParams.delete('page');
  } else {
    nextSearchParams.set('page', String(input.nextPage));
  }

  const query = nextSearchParams.toString();
  return query ? `${input.pathname}?${query}` : input.pathname;
};

export const buildGroupsRepositoryHref = (input: {
  organizationCode: string;
  project: Pick<NormalizedProject, 'parentGroupNm' | 'groupNm' | 'name'>;
}) => {
  return buildRepositoryBasePath({
    organizationCode: input.organizationCode,
    mainCode: input.project.parentGroupNm,
    subCode: input.project.groupNm,
    repoCode: input.project.name,
  });
};

export const formatGroupsRelativeTimeWithSuffix = (input: {
  date: string;
  suffixKey: 'timeSuffixRequested' | 'timeSuffixCreated';
  tCommon: (key: string, params?: Record<string, number>) => string;
  tGroups: (key: string, params: { time: string }) => string;
}) => {
  const relativeTime = getRelativeTime(input.date, input.tCommon);
  if (relativeTime === '-') {
    return relativeTime;
  }
  return input.tGroups(input.suffixKey, { time: relativeTime });
};

export const cancelRequestedGroupProject = async (requestId: number) => {
  await updateProjectCreateCancelCancelId(getApiClient(), {
    pathParams: { cancelId: requestId },
  });
};
