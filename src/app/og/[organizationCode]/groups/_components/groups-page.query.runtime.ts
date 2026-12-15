export type GroupsTabKey = 'all' | 'favorites' | 'requested';

type SearchParamsLike = {
  toString(): string;
};

const buildHrefFromSearchParams = (pathname: string, searchParams: URLSearchParams) => {
  const query = searchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
};

export const buildGroupsSearchHref = (input: {
  pathname: string;
  searchParams: SearchParamsLike;
  nextSearch: string;
}) => {
  const nextSearchParams = new URLSearchParams(input.searchParams.toString());
  const normalizedSearch = input.nextSearch.trim();

  if (normalizedSearch) {
    nextSearchParams.set('search', normalizedSearch);
    nextSearchParams.delete('tab');
  } else {
    nextSearchParams.delete('search');
  }
  nextSearchParams.delete('page');

  return buildHrefFromSearchParams(input.pathname, nextSearchParams);
};

export const buildGroupsTabHref = (input: {
  pathname: string;
  searchParams: SearchParamsLike;
  nextTab: GroupsTabKey;
}) => {
  const nextSearchParams = new URLSearchParams(input.searchParams.toString());

  if (input.nextTab === 'all') {
    nextSearchParams.delete('tab');
  } else {
    nextSearchParams.set('tab', input.nextTab);
  }

  if (input.nextTab !== 'all') {
    nextSearchParams.delete('search');
  }
  nextSearchParams.delete('page');

  return buildHrefFromSearchParams(input.pathname, nextSearchParams);
};

export const normalizeGroupsSearchForTabHref = (input: {
  pathname: string;
  searchParams: SearchParamsLike;
  activeTab: GroupsTabKey;
}) => {
  if (input.activeTab === 'all') {
    return buildHrefFromSearchParams(input.pathname, new URLSearchParams(input.searchParams.toString()));
  }

  return buildGroupsTabHref({
    pathname: input.pathname,
    searchParams: input.searchParams,
    nextTab: input.activeTab,
  });
};
