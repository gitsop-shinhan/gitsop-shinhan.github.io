'use client';

import type {
  ClipboardEvent as ReactClipboardEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
} from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Flex, Input } from 'antd';
import { LoadingOutlined, RightOutlined, SearchOutlined } from '@/components/common/icons';
import { useTranslations } from 'next-intl';
import {
  getSearchExperimentFlags,
  type SearchExperimentMode,
} from '@/lib/utils/search-experiment';
import type {
  RepositorySearchGroupResultItem,
  RepositorySearchResults,
  RepositorySearchSelectableItem,
  RepositorySearchSnapshot,
} from '@/lib/repository-search';
import type { GroupSearchActions } from '../_actions/group-search.actions';
import {
  buildGroupSearchSelectedDisplayValue,
  createEmptyGroupSearchResults,
  createGroupSearchResetStateOnRefocus,
  createRootGroupSearchDropdownLevel,
  getFirstVisibleGroupSearchRepository,
  getGroupSearchBrowseStatus,
  getGroupSearchMinimumLength,
  isGroupSearchKeywordEligible,
  resolveGroupSearchEnterAction,
  resolveGroupSearchBlurRestoreValue,
  shouldHideGroupSearchDrillDownOptions,
  type GroupSearchEmptyFocusMode,
  type GroupSearchEnterKeyMode,
  type GroupSearchDropdownLevel,
} from './group-search-dropdown.runtime';
import styles from './GroupSearchDropdown.module.css';

type GroupSearchDropdownLabels = {
  groups: string;
  subGroups: string;
  repositories: string;
  projectHeader: string;
  noResults: string;
  loading: string;
  loadFailed: string;
  placeholder: string;
  minimumSearchLengthHint: string;
};

type GroupSearchDropdownProps = {
  actions: GroupSearchActions;
  submittedQuery?: string;
  resetSignal?: number;
  searchExperimentMode?: SearchExperimentMode | null;
  minimumSearchLength?: number;
  emptyFocusMode?: GroupSearchEmptyFocusMode;
  enterKeyMode?: GroupSearchEnterKeyMode;
  searchGroupSelectionMode?: 'delegate' | 'drillDown';
};

type DropdownLevel = GroupSearchDropdownLevel;

type OptionAction =
  | {
      type: 'drillDownRoot';
      rootGroupId: number;
      rootGroupName: string;
    }
  | {
      type: 'drillDownSub';
      rootGroupId: number;
      rootGroupName: string;
      subGroupId: number;
      subGroupName: string;
    }
  | {
      type: 'navigate';
      item: RepositorySearchSelectableItem;
    };

type DropdownOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

type GroupedOption = {
  label: ReactNode;
  options: DropdownOption[];
};

type AutoCompleteOption = DropdownOption | GroupedOption;

type SearchScope = {
  context: DropdownLevel;
  keyword: string;
};

const EMPTY_SNAPSHOT: RepositorySearchSnapshot = {
  rootGroups: [],
  subGroups: [],
  repositories: [],
};

const SEARCH_RESULT_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 500;
const INVALID_SEARCH_CHAR_PATTERN = /[^A-Za-z0-9\u1100-\u11FF\u3130-\u318F\uA960-\uA97F\uAC00-\uD7AF-]/g;

function highlightMatch(text: string, query: string): ReactNode {
  if (!query.trim()) {
    return text;
  }

  const normalizedText = text.toLowerCase();
  const normalizedQuery = query.toLowerCase();
  const matchIndex = normalizedText.indexOf(normalizedQuery);

  if (matchIndex === -1) {
    return text;
  }

  const before = text.slice(0, matchIndex);
  const matched = text.slice(matchIndex, matchIndex + query.length);
  const after = text.slice(matchIndex + query.length);

  return (
    <>
      {before}
      <span className={styles.highlight}>
        {matched}
      </span>
      {after}
    </>
  );
}

const sanitizeSearchKeyword = (value: string): string =>
  value.replace(INVALID_SEARCH_CHAR_PATTERN, '').replace(/^-+/, '');

const getDropdownPrefix = (dropdownLevel: DropdownLevel): string => {
  if (dropdownLevel.level === 'root') {
    return '';
  }

  if (dropdownLevel.level === 'rootGroup') {
    return `${dropdownLevel.rootGroupName}/`;
  }

  return `${dropdownLevel.rootGroupName}/${dropdownLevel.subGroupName}/`;
};

const normalizeSearchValue = (value: string, prefix: string): string => {
  if (!value) {
    return '';
  }

  if (prefix && value.startsWith(prefix)) {
    return `${prefix}${sanitizeSearchKeyword(value.slice(prefix.length))}`;
  }

  return sanitizeSearchKeyword(value);
};

const extractSearchKeyword = (value: string, prefix: string): string => {
  if (prefix && value.startsWith(prefix)) {
    return value.slice(prefix.length).trim();
  }

  return value.trim();
};

const isAllowedSearchValue = (value: string, prefix: string): boolean => {
  if (!value) {
    return true;
  }

  if (prefix && value.startsWith(prefix)) {
    return sanitizeSearchKeyword(value.slice(prefix.length)) === value.slice(prefix.length);
  }

  return sanitizeSearchKeyword(value) === value;
};

const getSearchMatchPriority = (name: string, keyword: string): number | null => {
  const normalizedName = name.trim().toLowerCase();

  if (!keyword || !normalizedName.includes(keyword)) {
    return null;
  }

  if (normalizedName === keyword) {
    return 0;
  }

  if (normalizedName.startsWith(keyword)) {
    return 1;
  }

  return 2;
};

const sortGroupItems = (
  items: RepositorySearchGroupResultItem[],
  keyword: string,
): RepositorySearchGroupResultItem[] => {
  return [...items].sort((left, right) => {
    const leftPriority = getSearchMatchPriority(left.name, keyword) ?? Number.MAX_SAFE_INTEGER;
    const rightPriority = getSearchMatchPriority(right.name, keyword) ?? Number.MAX_SAFE_INTEGER;

    if (leftPriority !== rightPriority) {
      return leftPriority - rightPriority;
    }

    const typeCompare = (left.type === 'rootGroup' ? 0 : 1) - (right.type === 'rootGroup' ? 0 : 1);
    if (typeCompare !== 0) {
      return typeCompare;
    }

    const nameCompare = left.name.localeCompare(right.name);
    if (nameCompare !== 0) {
      return nameCompare;
    }

    const leftSortKey = left.type === 'rootGroup'
      ? left.name
      : `${left.rootGroupName}/${left.name}`;
    const rightSortKey = right.type === 'rootGroup'
      ? right.name
      : `${right.rootGroupName}/${right.name}`;

    return leftSortKey.localeCompare(rightSortKey);
  });
};

const hasEnabledOption = (options: AutoCompleteOption[]): boolean =>
  options.some((option) =>
    'options' in option
      ? option.options.some((groupOption) => !groupOption.disabled)
      : !option.disabled,
  );

const buildNextInputValue = (input: HTMLInputElement, insertedText: string): string => {
  const selectionStart = input.selectionStart ?? input.value.length;
  const selectionEnd = input.selectionEnd ?? input.value.length;

  return `${input.value.slice(0, selectionStart)}${insertedText}${input.value.slice(selectionEnd)}`;
};

const getRepositoryPathLabel = (
  repository: RepositorySearchSnapshot['repositories'][number],
  dropdownLevel: DropdownLevel,
): string => {
  if (dropdownLevel.level === 'root') {
    return repository.subGroupName
      ? `${repository.rootGroupName} / ${repository.subGroupName} / ${repository.name}`
      : `${repository.rootGroupName} / ${repository.name}`;
  }

  if (dropdownLevel.level === 'rootGroup') {
    return repository.subGroupName
      ? `${repository.subGroupName} / ${repository.name}`
      : repository.name;
  }

  return repository.name;
};

const getScopedSearchGroups = (
  groups: RepositorySearchGroupResultItem[],
  dropdownLevel: DropdownLevel,
): RepositorySearchGroupResultItem[] => {
  if (dropdownLevel.level === 'root') {
    return groups;
  }

  if (dropdownLevel.level === 'rootGroup') {
    return groups.filter(
      (group) => group.type === 'subGroup' && group.rootGroupId === dropdownLevel.rootGroupId,
    );
  }

  return [];
};

const getScopedSearchRepositories = (
  repositories: RepositorySearchResults['repositories'],
  dropdownLevel: DropdownLevel,
) => {
  if (dropdownLevel.level === 'root') {
    return repositories;
  }

  if (dropdownLevel.level === 'rootGroup') {
    return repositories.filter(
      (repository) => repository.rootGroupName === dropdownLevel.rootGroupName,
    );
  }

  return repositories.filter(
    (repository) =>
      repository.rootGroupName === dropdownLevel.rootGroupName
      && repository.subGroupName === dropdownLevel.subGroupName,
  );
};

export default function GroupSearchDropdown({
  actions,
  submittedQuery = '',
  resetSignal,
  searchExperimentMode,
  minimumSearchLength = 1,
  emptyFocusMode = 'hint',
  enterKeyMode = 'submitSearch',
  searchGroupSelectionMode = 'delegate',
}: GroupSearchDropdownProps) {
  const tCommon = useTranslations('common');
  const tGroups = useTranslations('groups');
  const tNav = useTranslations('nav');
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const optionActionMapRef = useRef(new Map<string, OptionAction>());
  const isFetchingRootRef = useRef(false);
  const searchRequestIdRef = useRef(0);
  const latestSubmittedQueryRef = useRef(submittedQuery);
  const resetSignalRef = useRef(resetSignal);
  const skipBlurRestoreRef = useRef(false);
  const [isClientReady, setIsClientReady] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const { enableImeFix } = getSearchExperimentFlags(searchExperimentMode);
  const normalizedMinimumSearchLength = useMemo(
    () => getGroupSearchMinimumLength(minimumSearchLength),
    [minimumSearchLength],
  );
  const shouldShowRootOptionsOnFocus = emptyFocusMode === 'rootBrowse';

  const labels = useMemo<GroupSearchDropdownLabels>(() => ({
    groups: tGroups('searchGroups'),
    subGroups: tGroups('searchSubGroups'),
    repositories: tGroups('searchRepositories'),
    projectHeader: tGroups('gitProjects'),
    noResults: tGroups('noResults'),
    loading: tCommon('loading'),
    loadFailed: tNav('headerSearchLoadFailed'),
    placeholder: tGroups('searchPlaceholder'),
    minimumSearchLengthHint: tGroups('searchMinimumLengthHint', {
      count: normalizedMinimumSearchLength,
    }),
  }), [normalizedMinimumSearchLength, tCommon, tGroups, tNav]);

  const [searchValue, setSearchValue] = useState('');
  const [selectedDisplayValue, setSelectedDisplayValue] = useState('');
  const [persistedSelectedDisplayValue, setPersistedSelectedDisplayValue] = useState('');
  const [debouncedSearchKeyword, setDebouncedSearchKeyword] = useState('');
  const [isSearchDebouncing, setIsSearchDebouncing] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [dropdownLevel, setDropdownLevel] = useState<DropdownLevel>(createRootGroupSearchDropdownLevel());
  const [snapshot, setSnapshot] = useState<RepositorySearchSnapshot | null>(null);
  const [searchResults, setSearchResults] = useState<RepositorySearchResults>(createEmptyGroupSearchResults());
  const [isLoadingRoot, setIsLoadingRoot] = useState(false);
  const [isLoadingDrillDown, setIsLoadingDrillDown] = useState(false);
  const [isLoadingSearchResults, setIsLoadingSearchResults] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const focusSearchInput = useCallback(() => {
    containerRef.current?.querySelector('input')?.focus();
  }, []);

  const resetDropdown = useCallback((nextValue = submittedQuery) => {
    setSelectedDisplayValue('');
    setPersistedSelectedDisplayValue('');
    setSearchValue(nextValue);
    setDebouncedSearchKeyword(nextValue.trim());
    setIsSearchDebouncing(false);
    setIsSearchMode(false);
    setSearchResults(createEmptyGroupSearchResults());
    setDropdownLevel(createRootGroupSearchDropdownLevel());
    setIsLoadingDrillDown(false);
    optionActionMapRef.current.clear();
  }, [submittedQuery]);

  useEffect(() => {
    latestSubmittedQueryRef.current = submittedQuery;
    setSelectedDisplayValue('');
    setPersistedSelectedDisplayValue('');
    setSearchValue(submittedQuery);
    setDebouncedSearchKeyword(submittedQuery.trim());
    setIsSearchDebouncing(false);
    if (!submittedQuery) {
      setIsSearchMode(false);
      setSearchResults(createEmptyGroupSearchResults());
      setDropdownLevel(createRootGroupSearchDropdownLevel());
    }
  }, [submittedQuery]);

  useEffect(() => {
    if (typeof resetSignal === 'undefined' || resetSignalRef.current === resetSignal) {
      return;
    }

    resetSignalRef.current = resetSignal;
    latestSubmittedQueryRef.current = '';
    skipBlurRestoreRef.current = false;
    clearCloseTimer();

    const resetState = createGroupSearchResetStateOnRefocus();
    setSelectedDisplayValue(resetState.selectedDisplayValue);
    setPersistedSelectedDisplayValue('');
    setSearchValue(resetState.searchValue);
    setDebouncedSearchKeyword(resetState.debouncedSearchKeyword);
    setIsSearchMode(resetState.isSearchMode);
    setIsSearchDebouncing(resetState.isSearchDebouncing);
    setDropdownLevel(resetState.dropdownLevel);
    setSearchResults(resetState.searchResults);
    setIsLoadingDrillDown(false);
    setIsDropdownOpen(false);
  }, [clearCloseTimer, resetSignal]);

  const ensureDrillDownSnapshot = useCallback(async (
    target:
      | { level: 'rootGroup'; rootGroupId: number; rootGroupName: string }
      | {
          level: 'subGroup';
          rootGroupId: number;
          rootGroupName: string;
          subGroupId: number;
          subGroupName: string;
        },
  ) => {
    setLoadError(null);
    setIsLoadingDrillDown(true);

    try {
      const nextSnapshotResult = await actions.preloadDrillDownSnapshot(target);
      setSnapshot(nextSnapshotResult.snapshot);
    } catch {
      setLoadError(labels.loadFailed);
    } finally {
      setIsLoadingDrillDown(false);
    }
  }, [actions, labels.loadFailed]);

  const ensureRootSnapshot = useCallback(async () => {
    if (snapshot) {
      return;
    }

    if (isFetchingRootRef.current) {
      return;
    }

    isFetchingRootRef.current = true;
    setIsLoadingRoot(true);
    setLoadError(null);

    try {
      const nextSnapshotResult = await actions.preloadRootSnapshot();
      setSnapshot(nextSnapshotResult.snapshot);
    } catch {
      setLoadError(labels.loadFailed);
    } finally {
      isFetchingRootRef.current = false;
      setIsLoadingRoot(false);
    }
  }, [actions, labels.loadFailed, snapshot]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  const currentPrefix = useMemo(
    () => getDropdownPrefix(dropdownLevel),
    [dropdownLevel],
  );

  const searchScope = useMemo<SearchScope>(() => {
    if (
      dropdownLevel.level !== 'root'
      && currentPrefix
      && searchValue.startsWith(currentPrefix)
    ) {
      return {
        context: dropdownLevel,
        keyword: extractSearchKeyword(searchValue, currentPrefix),
      };
    }

    return {
      context: { level: 'root' },
      keyword: searchValue.trim(),
    };
  }, [currentPrefix, dropdownLevel, searchValue]);

  const isEligibleSearchKeyword = useMemo(
    () => isGroupSearchKeywordEligible(searchScope.keyword, normalizedMinimumSearchLength),
    [normalizedMinimumSearchLength, searchScope.keyword],
  );

  useEffect(() => {
    if (enableImeFix && isComposing) {
      setIsSearchDebouncing(false);
      return;
    }

    if (!isSearchMode || !isEligibleSearchKeyword) {
      setDebouncedSearchKeyword('');
      setIsSearchDebouncing(false);
      return;
    }

    setIsSearchDebouncing(true);
    const timer = window.setTimeout(() => {
      setDebouncedSearchKeyword(searchScope.keyword.trim());
      setIsSearchDebouncing(false);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [enableImeFix, isComposing, isEligibleSearchKeyword, isSearchMode, searchScope.keyword]);

  const snapshotData = snapshot ?? EMPTY_SNAPSHOT;
  const rootGroups = snapshotData.rootGroups;
  const subGroups = snapshotData.subGroups;
  const repositories = snapshotData.repositories;
  const scopedSearchResults = useMemo(
    () => ({
      groups: getScopedSearchGroups(searchResults.groups, searchScope.context),
      repositories: getScopedSearchRepositories(searchResults.repositories, searchScope.context),
    }),
    [searchResults.groups, searchResults.repositories, searchScope.context],
  );

  useEffect(() => {
    if (enableImeFix && isComposing) {
      return;
    }

    const keyword = debouncedSearchKeyword.trim();

    if (!isSearchMode || !keyword || !isEligibleSearchKeyword) {
      searchRequestIdRef.current += 1;
      setSearchResults(createEmptyGroupSearchResults());
      setIsLoadingSearchResults(false);
      return;
    }

    const requestId = searchRequestIdRef.current + 1;
    searchRequestIdRef.current = requestId;
    setIsLoadingSearchResults(true);
    setLoadError(null);

    void actions.search(keyword).then((nextResults) => {
      if (searchRequestIdRef.current !== requestId) {
        return;
      }

      setSearchResults(nextResults);
    }).catch(() => {
      if (searchRequestIdRef.current !== requestId) {
        return;
      }

      setSearchResults(createEmptyGroupSearchResults());
      setLoadError(labels.loadFailed);
    }).finally(() => {
      if (searchRequestIdRef.current === requestId) {
        setIsLoadingSearchResults(false);
      }
    });
  }, [actions, debouncedSearchKeyword, enableImeFix, isComposing, isEligibleSearchKeyword, isSearchMode, labels.loadFailed]);

  const renderOptionWithChevron = useCallback((content: ReactNode) => (
    <Flex justify="space-between" align="center" className={styles.optionRow}>
      <span className={styles.optionContent}>{content}</span>
      <RightOutlined className={styles.optionChevron} />
    </Flex>
  ), []);

  const groupsSectionTitle = useMemo(() => {
    if (searchScope.context.level === 'root') {
      return labels.groups;
    }

    if (searchScope.context.level === 'rootGroup') {
      return searchScope.context.rootGroupName;
    }

    return `${searchScope.context.rootGroupName}/${searchScope.context.subGroupName}`;
  }, [labels.groups, searchScope.context]);

  const renderSectionHeader = useCallback(
    (title: string) => (
      <span className={styles.sectionHeader}>
        {title}
      </span>
    ),
    [],
  );

  const renderProjectsHeader = useCallback(() => {
    const title = dropdownLevel.level === 'subGroup'
      ? `${dropdownLevel.rootGroupName}/${dropdownLevel.subGroupName}`
      : labels.projectHeader;

    return (
      <span className={styles.sectionHeader}>
        {title}
      </span>
    );
  }, [dropdownLevel, labels.projectHeader]);

  const searchOptions = useMemo<AutoCompleteOption[]>(() => {
    if (!isSearchMode || !searchScope.keyword || !isEligibleSearchKeyword) {
      return [];
    }

    optionActionMapRef.current.clear();

    if (loadError) {
      return [];
    }

    if (isSearchDebouncing || isLoadingSearchResults) {
      return [];
    }

    const keyword = debouncedSearchKeyword.trim().toLowerCase();
    if (!keyword) {
      return [];
    }

    const matchedRepositories = scopedSearchResults.repositories.slice(0, SEARCH_RESULT_LIMIT);

    const matchedGroups = sortGroupItems(
      scopedSearchResults.groups,
      keyword,
    ).slice(0, SEARCH_RESULT_LIMIT);

    const nextOptions: AutoCompleteOption[] = [];

    if (matchedGroups.length > 0) {
      nextOptions.push({
        label: renderSectionHeader(groupsSectionTitle),
        options: matchedGroups.map((group) => {
          const value = group.type === 'rootGroup'
            ? `search-root-${group.id}`
            : `search-sub-${group.rootGroupId}-${group.id}`;

          if (searchGroupSelectionMode === 'drillDown') {
            if (group.type === 'rootGroup') {
              optionActionMapRef.current.set(value, {
                type: 'drillDownRoot',
                rootGroupId: group.id,
                rootGroupName: group.name,
              });
            } else {
              optionActionMapRef.current.set(value, {
                type: 'drillDownSub',
                rootGroupId: group.rootGroupId,
                rootGroupName: group.rootGroupName,
                subGroupId: group.id,
                subGroupName: group.name,
              });
            }
          } else {
            optionActionMapRef.current.set(value, {
              type: 'navigate',
              item: group,
            });
          }

          if (group.type === 'rootGroup' || searchScope.context.level !== 'root') {
            return {
              value,
              label: renderOptionWithChevron(highlightMatch(group.name, keyword)),
            };
          }

          return {
            value,
            label: renderOptionWithChevron(
              <>
                <span className={styles.optionPrefix}>
                  {group.rootGroupName} /{' '}
                </span>
                {highlightMatch(group.name, keyword)}
              </>,
            ),
          };
        }),
      });
    }

    if (matchedRepositories.length > 0) {
      nextOptions.push({
        label: renderSectionHeader(labels.repositories),
        options: matchedRepositories.map((repository) => {
          const value = `search-repo-${repository.rootGroupName}-${repository.subGroupName}-${repository.id}-${repository.name}`;
          optionActionMapRef.current.set(value, {
            type: 'navigate',
            item: { type: 'repository', ...repository },
          });

          return {
            value,
            label: renderOptionWithChevron(
              highlightMatch(getRepositoryPathLabel(repository, searchScope.context), keyword),
            ),
          };
        }),
      });
    }

    return nextOptions;
  }, [
    debouncedSearchKeyword,
    groupsSectionTitle,
    isEligibleSearchKeyword,
    isSearchDebouncing,
    isLoadingSearchResults,
    isSearchMode,
    labels.repositories,
    loadError,
    renderOptionWithChevron,
    renderSectionHeader,
    searchScope.context,
    searchScope.keyword,
    scopedSearchResults.groups,
    scopedSearchResults.repositories,
    searchGroupSelectionMode,
  ]);

  const firstVisibleRepository = useMemo(
    () => getFirstVisibleGroupSearchRepository({
      isSearchMode,
      dropdownLevel,
      scopedSearchRepositories: scopedSearchResults.repositories,
      repositories,
    }),
    [dropdownLevel, isSearchMode, repositories, scopedSearchResults.repositories],
  );

  const drillDownOptions = useMemo<AutoCompleteOption[]>(() => {
    if (shouldHideGroupSearchDrillDownOptions({ isSearchMode, isLoadingDrillDown })) {
      return [];
    }

    optionActionMapRef.current.clear();

    if (!shouldShowRootOptionsOnFocus && dropdownLevel.level === 'root') {
      return [];
    }

    if (!snapshot) {
      return [];
    }

    if (dropdownLevel.level === 'root') {
      return rootGroups.map((group) => {
        const value = `root-${group.id}`;
        optionActionMapRef.current.set(value, {
          type: 'drillDownRoot',
          rootGroupId: group.id,
          rootGroupName: group.name,
        });

        return {
          value,
          label: renderOptionWithChevron(group.name),
        };
      });
    }

    const nextOptions: AutoCompleteOption[] = [];

    if (dropdownLevel.level === 'rootGroup') {
      const levelSubGroups = subGroups.filter(
        (subGroup) => subGroup.rootGroupId === dropdownLevel.rootGroupId,
      );
      const levelProjects = repositories.filter(
        (repository) =>
          repository.rootGroupName === dropdownLevel.rootGroupName
          && !repository.subGroupName,
      );

      if (levelSubGroups.length > 0) {
        nextOptions.push({
          label: renderSectionHeader(dropdownLevel.rootGroupName),
          options: levelSubGroups.map((subGroup) => {
            const value = `sub-${subGroup.id}`;
            optionActionMapRef.current.set(value, {
              type: 'drillDownSub',
              rootGroupId: dropdownLevel.rootGroupId,
              rootGroupName: dropdownLevel.rootGroupName,
              subGroupId: subGroup.id,
              subGroupName: subGroup.name,
            });

            return {
              value,
              label: renderOptionWithChevron(subGroup.name),
            };
          }),
        });
      }

      nextOptions.push({
        label: renderProjectsHeader(),
        options:
          levelProjects.length > 0
            ? levelProjects.map((repository) => {
                const value = `project-${repository.id}-${repository.name}`;
                optionActionMapRef.current.set(value, {
                  type: 'navigate',
                  item: {
                    type: 'repository',
                    ...repository,
                  },
                });

                return {
                  value,
                  label: renderOptionWithChevron(repository.name),
                };
              })
            : [
                {
                  value: 'no-projects',
                  label: (
                    <span className={styles.optionPrefix}>
                      {labels.noResults}
                    </span>
                  ),
                  disabled: true,
                },
              ],
      });

      return nextOptions;
    }

    const levelProjects = repositories.filter(
      (repository) =>
        repository.rootGroupName === dropdownLevel.rootGroupName
        && repository.subGroupName === dropdownLevel.subGroupName,
    );

    nextOptions.push({
      label: renderProjectsHeader(),
      options:
        levelProjects.length > 0
          ? levelProjects.map((repository) => {
              const value = `project-${repository.id}-${repository.name}`;
              optionActionMapRef.current.set(value, {
                type: 'navigate',
                item: {
                  type: 'repository',
                  ...repository,
                },
              });

              return {
                value,
                label: renderOptionWithChevron(repository.name),
              };
            })
          : [
              {
                value: 'no-projects',
                label: (
                  <span className={styles.optionPrefix}>
                    {labels.noResults}
                  </span>
                ),
                disabled: true,
              },
            ],
    });

    return nextOptions;
  }, [
    dropdownLevel,
    isSearchMode,
    labels.noResults,
    isLoadingDrillDown,
    renderOptionWithChevron,
    renderSectionHeader,
    renderProjectsHeader,
    repositories,
    rootGroups,
    snapshot,
    subGroups,
    shouldShowRootOptionsOnFocus,
  ]);

  const autoCompleteOptions = isSearchMode ? searchOptions : drillDownOptions;
  const isSearchLoading =
    isSearchMode
    && Boolean(searchScope.keyword)
    && !loadError
    && (isSearchDebouncing || isLoadingSearchResults);

  const dropdownStatusContent = useMemo(() => {
    const renderStatusPanel = (content: ReactNode, loading = false) => (
      <Flex
        vertical
        align="center"
        justify="center"
        className={styles.statusPanel}
      >
        {loading ? (
          <LoadingOutlined className={styles.statusIcon} />
        ) : null}
        <span className={styles.statusText}>
          {content}
        </span>
      </Flex>
    );

    if (isSearchMode) {
      if (!searchScope.keyword || !isEligibleSearchKeyword) {
        return renderStatusPanel(labels.minimumSearchLengthHint);
      }

      if (loadError) {
        return renderStatusPanel(labels.loadFailed);
      }

      if (isSearchDebouncing || isLoadingSearchResults) {
        return renderStatusPanel(labels.loading, true);
      }

      if (searchOptions.length === 0) {
        return renderStatusPanel(labels.noResults);
      }

      return null;
    }

    const browseStatus = getGroupSearchBrowseStatus({
      dropdownLevel,
      emptyFocusMode,
      isLoadingRoot,
      isLoadingDrillDown,
      hasSnapshot: Boolean(snapshot),
      hasLoadError: Boolean(loadError),
      rootGroupCount: rootGroups.length,
    });

    if (browseStatus === 'loading') {
      return renderStatusPanel(labels.loading, true);
    }

    if (browseStatus === 'minimumSearchLengthHint') {
      return renderStatusPanel(labels.minimumSearchLengthHint);
    }

    if (browseStatus === 'loadFailed') {
      return renderStatusPanel(labels.loadFailed);
    }

    if (browseStatus === 'noResults') {
      return renderStatusPanel(labels.noResults);
    }

    return null;
  }, [
    dropdownLevel,
    isLoadingRoot,
    isLoadingDrillDown,
    isLoadingSearchResults,
    isSearchDebouncing,
    isEligibleSearchKeyword,
    isSearchMode,
    labels.loadFailed,
    labels.loading,
    labels.minimumSearchLengthHint,
    labels.noResults,
    loadError,
    rootGroups.length,
    searchOptions.length,
    emptyFocusMode,
    searchScope.keyword,
    snapshot,
  ]);

  const hasOptions = hasEnabledOption(autoCompleteOptions);

  const openRootGroup = useCallback((rootGroupId: number, rootGroupName: string) => {
    clearCloseTimer();
    setIsSearchMode(false);
    setSelectedDisplayValue('');
    setDropdownLevel({
      level: 'rootGroup',
      rootGroupId,
      rootGroupName,
    });
    setSearchValue(`${rootGroupName}/`);
    setDebouncedSearchKeyword('');
    setIsSearchDebouncing(false);
    setSearchResults(createEmptyGroupSearchResults());
    setIsDropdownOpen(true);
    requestAnimationFrame(() => {
      focusSearchInput();
    });
  }, [clearCloseTimer, focusSearchInput]);

  const openSubGroup = useCallback((
    rootGroupId: number,
    rootGroupName: string,
    subGroupId: number,
    subGroupName: string,
  ) => {
    clearCloseTimer();
    setIsSearchMode(false);
    setSelectedDisplayValue('');
    setDropdownLevel({
      level: 'subGroup',
      rootGroupId,
      rootGroupName,
      subGroupId,
      subGroupName,
    });
    setSearchValue(`${rootGroupName}/${subGroupName}/`);
    setDebouncedSearchKeyword('');
    setIsSearchDebouncing(false);
    setSearchResults(createEmptyGroupSearchResults());
    setIsDropdownOpen(true);
    requestAnimationFrame(() => {
      focusSearchInput();
    });
  }, [clearCloseTimer, focusSearchInput]);

  const handleSelectedItem = useCallback((item: RepositorySearchSelectableItem) => {
    const nextSelectedDisplayValue = buildGroupSearchSelectedDisplayValue(item);
    skipBlurRestoreRef.current = true;
    setSelectedDisplayValue(nextSelectedDisplayValue);
    setPersistedSelectedDisplayValue(nextSelectedDisplayValue);
    setSearchValue(nextSelectedDisplayValue);
    setDebouncedSearchKeyword('');
    setIsSearchDebouncing(false);
    setIsSearchMode(false);
    setDropdownLevel(createRootGroupSearchDropdownLevel());
    setSearchResults(createEmptyGroupSearchResults());
    actions.onSelectItem(item);
    setIsDropdownOpen(false);
  }, [actions]);

  const handleAutoCompleteSelect = useCallback(
    (value: string) => {
      const action = optionActionMapRef.current.get(value);
      if (!action) {
        return;
      }

      if (action.type === 'drillDownRoot') {
        void ensureDrillDownSnapshot({
          level: 'rootGroup',
          rootGroupId: action.rootGroupId,
          rootGroupName: action.rootGroupName,
        }).then(() => {
          openRootGroup(action.rootGroupId, action.rootGroupName);
        }).catch(() => undefined);
        return;
      }

      if (action.type === 'drillDownSub') {
        void ensureDrillDownSnapshot({
          level: 'subGroup',
          rootGroupId: action.rootGroupId,
          rootGroupName: action.rootGroupName,
          subGroupId: action.subGroupId,
          subGroupName: action.subGroupName,
        }).then(() => {
          openSubGroup(
            action.rootGroupId,
            action.rootGroupName,
            action.subGroupId,
            action.subGroupName,
          );
        }).catch(() => undefined);
        return;
      }

      handleSelectedItem(action.item);
    },
    [ensureDrillDownSnapshot, handleSelectedItem, openRootGroup, openSubGroup],
  );

  const handleSearchChange = useCallback(
    (nextValue: string) => {
      clearCloseTimer();
      setSelectedDisplayValue('');

      const normalizedValue = normalizeSearchValue(nextValue, currentPrefix);
      const nextPrefix = dropdownLevel.level === 'root' ? '' : currentPrefix;
      const isScopedInput = Boolean(nextPrefix) && normalizedValue.startsWith(nextPrefix);
      const nextKeyword = extractSearchKeyword(normalizedValue, isScopedInput ? nextPrefix : '');

      setSearchValue(normalizedValue);
      setDebouncedSearchKeyword(nextKeyword);

      if (!nextKeyword) {
        setIsSearchMode(false);
        setSearchResults(createEmptyGroupSearchResults());
        if (!normalizedValue) {
          setDropdownLevel(createRootGroupSearchDropdownLevel());
        }
      } else {
        setIsSearchMode(true);
        if (!isScopedInput) {
          setDropdownLevel(createRootGroupSearchDropdownLevel());
        }
      }

      setIsDropdownOpen(true);
      if (shouldShowRootOptionsOnFocus || dropdownLevel.level !== 'root') {
        void ensureRootSnapshot();
      }
    },
    [clearCloseTimer, currentPrefix, dropdownLevel.level, ensureRootSnapshot, shouldShowRootOptionsOnFocus],
  );

  const handleFocus = useCallback(() => {
    clearCloseTimer();
    if (selectedDisplayValue) {
      const resetState = createGroupSearchResetStateOnRefocus();
      setSelectedDisplayValue(resetState.selectedDisplayValue);
      setSearchValue(resetState.searchValue);
      setDebouncedSearchKeyword(resetState.debouncedSearchKeyword);
      setIsSearchMode(resetState.isSearchMode);
      setIsSearchDebouncing(resetState.isSearchDebouncing);
      setDropdownLevel(resetState.dropdownLevel);
      setSearchResults(resetState.searchResults);
    }
    setIsDropdownOpen(true);
    if (shouldShowRootOptionsOnFocus) {
      void ensureRootSnapshot();
    }
  }, [clearCloseTimer, ensureRootSnapshot, selectedDisplayValue, shouldShowRootOptionsOnFocus]);

  const handleBlur = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setIsDropdownOpen(false);
      setIsSearchMode(false);
      setDropdownLevel(createRootGroupSearchDropdownLevel());
      setSearchResults(createEmptyGroupSearchResults());
      setDebouncedSearchKeyword(latestSubmittedQueryRef.current.trim());
      setIsSearchDebouncing(false);

      if (skipBlurRestoreRef.current) {
        skipBlurRestoreRef.current = false;
      } else {
        const nextSearchValue = resolveGroupSearchBlurRestoreValue({
          submittedQuery: latestSubmittedQueryRef.current,
          selectedDisplayValue: persistedSelectedDisplayValue,
        });

        setSelectedDisplayValue(persistedSelectedDisplayValue.trim());
        setSearchValue(nextSearchValue);
      }

      closeTimerRef.current = null;
    }, 300);
  }, [clearCloseTimer, persistedSelectedDisplayValue]);

  const handleSubmit = useCallback(() => {
    if (enableImeFix && isComposing) {
      return;
    }

    if (enterKeyMode === 'submitSearch') {
      if (!actions.onSubmitSearch) {
        return;
      }

      const nextQuery = searchScope.keyword.trim();

      if (!nextQuery) {
        skipBlurRestoreRef.current = false;
        actions.onClearSearch?.();
        setPersistedSelectedDisplayValue('');
        setIsDropdownOpen(false);
        resetDropdown('');
        return;
      }

      skipBlurRestoreRef.current = true;
      actions.onSubmitSearch(nextQuery);
      setIsDropdownOpen(false);
      setIsSearchMode(false);
      setDropdownLevel(createRootGroupSearchDropdownLevel());
      setSearchResults(createEmptyGroupSearchResults());
      setSearchValue(nextQuery);
      setDebouncedSearchKeyword(nextQuery);
      setIsSearchDebouncing(false);
      (document.activeElement as HTMLElement | null)?.blur();
      return;
    }

    const enterAction = resolveGroupSearchEnterAction({
      enterKeyMode,
      isLoading: isLoadingRoot || isLoadingDrillDown || isSearchLoading,
      firstVisibleRepository,
      searchKeyword: searchScope.keyword.trim(),
    });

    if (enterAction.type === 'selectRepository') {
      handleSelectedItem({
        type: 'repository',
        ...enterAction.repository,
      });
      return;
    }

    if (enterAction.type === 'clearAndBlur') {
      skipBlurRestoreRef.current = false;
      actions.onClearSearch?.();
      setSelectedDisplayValue('');
      setPersistedSelectedDisplayValue('');
      setIsDropdownOpen(false);
      resetDropdown('');
      (document.activeElement as HTMLElement | null)?.blur();
      return;
    }

    if (enterAction.type === 'noop') {
      return;
    }
  }, [
    actions,
    enableImeFix,
    enterKeyMode,
    firstVisibleRepository,
    handleSelectedItem,
    isComposing,
    isLoadingDrillDown,
    isLoadingRoot,
    isSearchLoading,
    resetDropdown,
    searchScope.keyword,
  ]);

  const handleInputKeyDown = useCallback((event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (enableImeFix && (event.nativeEvent.isComposing || isComposing)) {
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      handleSubmit();
      return;
    }

    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const nextValue = buildNextInputValue(event.currentTarget, event.key);
    if (!isAllowedSearchValue(nextValue, currentPrefix)) {
      event.preventDefault();
    }
  }, [currentPrefix, enableImeFix, handleSubmit, isComposing]);

  const handleInputPaste = useCallback((event: ReactClipboardEvent<HTMLInputElement>) => {
    const pastedText = event.clipboardData.getData('text');
    const nextValue = buildNextInputValue(event.currentTarget, pastedText);

    if (!isAllowedSearchValue(nextValue, currentPrefix)) {
      event.preventDefault();
    }
  }, [currentPrefix]);

  const handleCompositionStart = useCallback(() => {
    if (!enableImeFix) {
      return;
    }

    // QA 플래그가 켜진 경우 조합 완료 전에는 검색 debounce와 Enter 제출을 멈춘다.
    setIsComposing(true);
    setIsSearchDebouncing(false);
  }, [enableImeFix]);

  const handleCompositionEnd = useCallback((event: React.CompositionEvent<HTMLInputElement>) => {
    if (!enableImeFix) {
      return;
    }

    setIsComposing(false);
    handleSearchChange(event.currentTarget.value);
  }, [enableImeFix, handleSearchChange]);

  if (!isClientReady) {
    return (
      <div ref={containerRef} className={styles.root}>
        <Input.Search
          placeholder={labels.placeholder}
          value={submittedQuery}
          readOnly
          className={`group-search-input ${styles.searchInput}`}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={styles.root}>
      <Input.Search
        placeholder={labels.placeholder}
        value={searchValue}
        loading={isLoadingRoot || isSearchLoading}
        enterButton={actions.onSubmitSearch ? <Button type='default' icon={<SearchOutlined />} /> : false}
        className={`group-search-input ${styles.searchInput}`}
        onChange={(event) => handleSearchChange(event.target.value)}
        onSearch={() => {
          if (enableImeFix && isComposing) {
            return;
          }

          handleSubmit();
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleInputKeyDown}
        onPaste={handleInputPaste}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
      />
      {isDropdownOpen && (Boolean(dropdownStatusContent) || autoCompleteOptions.length > 0 || hasOptions) ? (
        <div className={styles.dropdownPanel} role='listbox'>
          {dropdownStatusContent && autoCompleteOptions.length === 0 ? dropdownStatusContent : null}
          {autoCompleteOptions.map((option, index) => (
            'options' in option ? (
              <div
                key={`group-${index}`}
                className={styles.dropdownGroup}
              >
                <div className={styles.sectionHeader}>
                  {option.label}
                </div>
                {option.options.map((groupOption) => (
                  <button
                    key={groupOption.value}
                    type='button'
                    className={styles.dropdownOption}
                    disabled={groupOption.disabled}
                    onMouseDown={(event) => {
                      event.preventDefault();
                    }}
                    onClick={() => handleAutoCompleteSelect(groupOption.value)}
                  >
                    <span className={groupOption.disabled ? styles.dropdownOptionDisabled : undefined}>
                      {groupOption.label}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <button
                key={option.value}
                type='button'
                className={styles.dropdownOption}
                disabled={option.disabled}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={() => handleAutoCompleteSelect(option.value)}
              >
                <span className={option.disabled ? styles.dropdownOptionDisabled : undefined}>
                  {option.label}
                </span>
              </button>
            )
          ))}
        </div>
      ) : null}
    </div>
  );
}

export type { GroupSearchDropdownProps };
