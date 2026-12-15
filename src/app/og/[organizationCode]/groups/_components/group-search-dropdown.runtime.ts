import type {
  RepositorySearchItem,
  RepositorySearchResults,
  RepositorySearchSelectableItem,
} from '@/lib/repository-search';

export type GroupSearchDropdownLevel =
  | { level: 'root' }
  | { level: 'rootGroup'; rootGroupId: number; rootGroupName: string }
  | {
      level: 'subGroup';
      rootGroupId: number;
      rootGroupName: string;
      subGroupId: number;
      subGroupName: string;
    };

export type GroupSearchResetState = {
  selectedDisplayValue: string;
  searchValue: string;
  debouncedSearchKeyword: string;
  isSearchMode: boolean;
  isSearchDebouncing: boolean;
  dropdownLevel: GroupSearchDropdownLevel;
  searchResults: RepositorySearchResults;
};

export type GroupSearchBrowseStatus =
  | 'minimumSearchLengthHint'
  | 'loading'
  | 'loadFailed'
  | 'noResults'
  | null;

export type GroupSearchEmptyFocusMode = 'hint' | 'rootBrowse';
export type GroupSearchEnterKeyMode = 'submitSearch' | 'selectFirstVisibleRepository';

export type GroupSearchEnterAction =
  | { type: 'submitSearch'; query: string }
  | { type: 'selectRepository'; repository: RepositorySearchItem }
  | { type: 'clearAndBlur' }
  | { type: 'noop' };

export const createEmptyGroupSearchResults = (): RepositorySearchResults => ({
  groups: [],
  repositories: [],
});

export const createRootGroupSearchDropdownLevel = (): GroupSearchDropdownLevel => ({
  level: 'root',
});

export const getGroupSearchMinimumLength = (minimumSearchLength = 1): number => {
  if (!Number.isFinite(minimumSearchLength)) {
    return 1;
  }

  return Math.max(1, Math.floor(minimumSearchLength));
};

export const isGroupSearchKeywordEligible = (
  keyword: string,
  minimumSearchLength = 1,
): boolean => {
  return keyword.trim().length >= getGroupSearchMinimumLength(minimumSearchLength);
};

export const buildGroupSearchSelectedDisplayValue = (
  item: Pick<RepositorySearchSelectableItem, 'name'>,
): string => {
  return item.name.trim();
};

export const resolveGroupSearchBlurRestoreValue = ({
  submittedQuery,
  selectedDisplayValue,
}: {
  submittedQuery: string;
  selectedDisplayValue: string;
}): string => {
  const nextSelectedDisplayValue = selectedDisplayValue.trim();

  if (nextSelectedDisplayValue) {
    return nextSelectedDisplayValue;
  }

  return submittedQuery;
};

export const createGroupSearchResetStateOnRefocus = (): GroupSearchResetState => ({
  selectedDisplayValue: '',
  searchValue: '',
  debouncedSearchKeyword: '',
  isSearchMode: false,
  isSearchDebouncing: false,
  dropdownLevel: createRootGroupSearchDropdownLevel(),
  searchResults: createEmptyGroupSearchResults(),
});

export const shouldHideGroupSearchDrillDownOptions = ({
  isSearchMode,
  isLoadingDrillDown,
}: {
  isSearchMode: boolean;
  isLoadingDrillDown: boolean;
}): boolean => {
  return isSearchMode || isLoadingDrillDown;
};

export const getGroupSearchBrowseStatus = ({
  dropdownLevel,
  emptyFocusMode,
  isLoadingRoot,
  isLoadingDrillDown,
  hasSnapshot,
  hasLoadError,
  rootGroupCount,
}: {
  dropdownLevel: GroupSearchDropdownLevel;
  emptyFocusMode: GroupSearchEmptyFocusMode;
  isLoadingRoot: boolean;
  isLoadingDrillDown: boolean;
  hasSnapshot: boolean;
  hasLoadError: boolean;
  rootGroupCount: number;
}): GroupSearchBrowseStatus => {
  if (isLoadingDrillDown) {
    return 'loading';
  }

  if (emptyFocusMode === 'hint' && dropdownLevel.level === 'root') {
    return 'minimumSearchLengthHint';
  }

  if (isLoadingRoot && !hasSnapshot) {
    return 'loading';
  }

  if (hasLoadError && !hasSnapshot) {
    return 'loadFailed';
  }

  if (hasSnapshot && dropdownLevel.level === 'root' && rootGroupCount === 0) {
    return 'noResults';
  }

  return null;
};

export const getFirstVisibleGroupSearchRepository = ({
  isSearchMode,
  dropdownLevel,
  scopedSearchRepositories,
  repositories,
}: {
  isSearchMode: boolean;
  dropdownLevel: GroupSearchDropdownLevel;
  scopedSearchRepositories: RepositorySearchItem[];
  repositories: RepositorySearchItem[];
}): RepositorySearchItem | null => {
  if (isSearchMode) {
    return scopedSearchRepositories[0] ?? null;
  }

  if (dropdownLevel.level === 'root') {
    return null;
  }

  if (dropdownLevel.level === 'rootGroup') {
    return repositories.find(
      (repository) =>
        repository.rootGroupName === dropdownLevel.rootGroupName
        && !repository.subGroupName,
    ) ?? null;
  }

  return repositories.find(
    (repository) =>
      repository.rootGroupName === dropdownLevel.rootGroupName
      && repository.subGroupName === dropdownLevel.subGroupName,
  ) ?? null;
};

export const resolveGroupSearchEnterAction = ({
  enterKeyMode,
  isLoading,
  firstVisibleRepository,
  searchKeyword,
}: {
  enterKeyMode: GroupSearchEnterKeyMode;
  isLoading: boolean;
  firstVisibleRepository: RepositorySearchItem | null;
  searchKeyword: string;
}): GroupSearchEnterAction => {
  if (enterKeyMode === 'selectFirstVisibleRepository') {
    if (isLoading || !firstVisibleRepository) {
      return { type: 'clearAndBlur' };
    }

    return {
      type: 'selectRepository',
      repository: firstVisibleRepository,
    };
  }

  const nextQuery = searchKeyword.trim();
  if (!nextQuery) {
    return { type: 'clearAndBlur' };
  }

  return {
    type: 'submitSearch',
    query: nextQuery,
  };
};
