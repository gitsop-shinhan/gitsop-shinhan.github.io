const THIRTY_DAYS_IN_MS = 30 * 24 * 60 * 60 * 1000;

export const buildGroupsAllTabCount = (input: {
  isSearchResultsMode: boolean;
  browseTotalCount: number;
  searchRepositoriesLength: number;
  searchGroupsLength: number;
}) => {
  if (!input.isSearchResultsMode) {
    return input.browseTotalCount;
  }

  return input.searchRepositoriesLength + input.searchGroupsLength;
};

export const shouldShowGroupsSearchApprovedTag = (input: {
  createdAt?: string;
  nowTimestamp?: number;
}) => {
  const createdTimestamp = Date.parse(input.createdAt ?? '');

  if (Number.isNaN(createdTimestamp)) {
    return false;
  }

  const nowTimestamp = input.nowTimestamp ?? Date.now();
  const elapsedTime = nowTimestamp - createdTimestamp;

  if (elapsedTime < 0) {
    return false;
  }

  return elapsedTime <= THIRTY_DAYS_IN_MS;
};
