'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Input, Spin, theme } from 'antd';
import { SearchOutlined } from '@/components/common/icons';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import {
  getSearchExperimentFlags,
  type SearchExperimentMode,
} from '@/lib/utils/search-experiment';
import { unsavedChangesNavigationProps } from '@/lib/unsaved-changes-navigation';
import styles from './header-repository-search.module.css';
import type {
  AppHeaderSearchActions,
  HeaderSearchRecentItems,
  HeaderSearchResults,
  HeaderSearchSelectableItem,
} from './search-actions';

const SEARCH_DEBOUNCE_MS = 150;
const HEADER_SEARCH_INPUT_LINE_HEIGHT_PX = 22;
const HEADER_SEARCH_INPUT_FONT_SIZE_PX = 14;

type HeaderRepositorySearchInputTokens = {
  colorBgContainer: string;
  colorFillSecondary: string;
  colorText: string;
  colorTextPlaceholder: string;
  controlHeight: number;
  paddingInline: number;
};

type HeaderRepositorySearchStyleVars = CSSProperties & Record<
  | '--header-search-bg'
  | '--header-search-text'
  | '--header-search-title'
  | '--header-search-highlight'
  | '--header-search-input-placeholder'
  | '--header-search-shortcut-bg'
  | '--header-search-shortcut-color',
  string
>;

type ExtendedHeaderRepositorySearchToken = ReturnType<typeof theme.useToken>['token'] & {
  borderRadius999?: number;
};

type HeaderRepositorySearchLabels = {
  activePlaceholder?: string;
  recentRepositories: string;
  recentProjects: string;
  repositories: string;
  projects: string;
  repositoryResultsTitle: (query: string) => string;
  projectResultsTitle: (query: string) => string;
  noResults: string;
  loading: string;
  loadFailed: string;
};

type HeaderRepositorySearchProps = {
  placeholder: string;
  labels: HeaderRepositorySearchLabels;
  actions: AppHeaderSearchActions;
  searchExperimentMode?: SearchExperimentMode | null;
};

type DropdownOption = {
  value: string;
  item: HeaderSearchSelectableItem;
  label: string;
};

type DropdownSection = {
  title: string;
  options: DropdownOption[];
};

const EMPTY_RECENT_ITEMS: HeaderSearchRecentItems = {
  repositories: [],
  projects: [],
};

const EMPTY_RESULTS: HeaderSearchResults = {
  repositories: [],
  projects: [],
};

const isTypingElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  const tagName = target.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }

  return target.getAttribute('role') === 'textbox';
};

const getOptionValue = (item: HeaderSearchSelectableItem): string => {
  if (item.type === 'project') {
    return `project-${item.id}`;
  }

  return `repository-${item.rootGroupName}-${item.subGroupName}-${item.id}-${item.name}`;
};

export default function HeaderRepositorySearch({
  placeholder,
  labels,
  actions,
  searchExperimentMode,
}: HeaderRepositorySearchProps) {
  const { token } = theme.useToken();
  const extendedToken = token as ExtendedHeaderRepositorySearchToken;
  const listId = useId();
  const [activeValue, setActiveValue] = useState<string | null>(null);
  const { resolvedThemeMode } = useThemeOverride();
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRequestIdRef = useRef(0);
  const warmupStartedRef = useRef(false);
  const inputComponentTokens: HeaderRepositorySearchInputTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Input
    : lightFigmaTokens.components.Input;

  const [isClientReady, setIsClientReady] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoadingRecent, setIsLoadingRecent] = useState(false);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [isSearchPending, setIsSearchPending] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [recentItems, setRecentItems] = useState<HeaderSearchRecentItems>(EMPTY_RECENT_ITEMS);
  const [searchResults, setSearchResults] = useState<HeaderSearchResults>(EMPTY_RESULTS);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { enableImeFix } = getSearchExperimentFlags(searchExperimentMode);
  const palette = resolvedThemeMode === 'dark' ? darkFigmaTokens.token : lightFigmaTokens.token;

  const trimmedQuery = inputValue.trim();
  const isSearchMode = trimmedQuery.length > 0;
  const styleVars = useMemo<HeaderRepositorySearchStyleVars>(() => ({
    '--header-search-bg': palette.colorBgCard,
    '--header-search-text': palette.colorText,
    '--header-search-title': resolvedThemeMode === 'dark' ? palette.colorTextSecondary : palette.colorTextTertiary,
    '--header-search-highlight': palette.colorBgLayout,
    '--header-search-input-placeholder': inputComponentTokens.colorTextPlaceholder,
    '--header-search-shortcut-bg': inputComponentTokens.colorFillSecondary,
    '--header-search-shortcut-color': inputComponentTokens.colorTextPlaceholder,
  }), [inputComponentTokens, palette, resolvedThemeMode]);
  const inputSemanticStyles = useMemo(() => ({
    root: {
      height: inputComponentTokens.controlHeight,
      paddingInline: inputComponentTokens.paddingInline,
      paddingBlock: 0,
      borderRadius: extendedToken.borderRadius999 ?? 999,
      background: inputComponentTokens.colorBgContainer,
      boxShadow: isDropdownOpen ? `inset 0 0 0 1px ${palette.colorPrimary}` : 'none',
    },
    input: {
      height: 'auto',
      padding: 0,
      color: inputComponentTokens.colorText,
      background: 'transparent',
      fontFamily: 'var(--font-family)',
      fontSize: HEADER_SEARCH_INPUT_FONT_SIZE_PX,
      lineHeight: `${HEADER_SEARCH_INPUT_LINE_HEIGHT_PX}px`,
      caretColor: token.colorPrimary,
    },
    suffix: {
      marginInlineStart: token.marginXS,
    },
  }), [extendedToken.borderRadius999, inputComponentTokens, isDropdownOpen, palette.colorPrimary, token.colorPrimary, token.marginXS]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearSearchTimer = useCallback(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
  }, []);

  const focusSearchInput = useCallback(() => {
    containerRef.current?.querySelector('input')?.focus();
  }, []);

  const startWarmup = useCallback(() => {
    if (warmupStartedRef.current) {
      return;
    }

    warmupStartedRef.current = true;
    void actions.warmupSearchSources();
  }, [actions]);

  const loadRecentItems = useCallback(async () => {
    setIsLoadingRecent(true);
    setLoadError(null);

    try {
      const nextItems = await actions.loadRecentItems();
      setRecentItems(nextItems);
    } catch {
      setLoadError(labels.loadFailed);
    } finally {
      setIsLoadingRecent(false);
    }
  }, [actions, labels.loadFailed]);

  const runSearch = useCallback(async (query: string) => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      setSearchResults(EMPTY_RESULTS);
      setLoadError(null);
      setIsLoadingSearch(false);
      setIsSearchPending(false);
      return;
    }

    const requestId = searchRequestIdRef.current + 1;
    searchRequestIdRef.current = requestId;
    setIsLoadingSearch(true);
    setLoadError(null);

    try {
      const nextResults = await actions.search(normalizedQuery);
      if (searchRequestIdRef.current !== requestId) {
        return;
      }

      setSearchResults(nextResults);
    } catch {
      if (searchRequestIdRef.current !== requestId) {
        return;
      }

      setSearchResults(EMPTY_RESULTS);
      setLoadError(labels.loadFailed);
    } finally {
      if (searchRequestIdRef.current === requestId) {
        setIsSearchPending(false);
        setIsLoadingSearch(false);
      }
    }
  }, [actions, labels.loadFailed]);

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearSearchTimer();
    };
  }, [clearCloseTimer, clearSearchTimer]);

  useEffect(() => {
    if (enableImeFix && isComposing) {
      clearSearchTimer();
      setIsSearchPending(false);
      return;
    }

    if (!isFocused || !isSearchMode) {
      clearSearchTimer();
      if (!isFocused) {
        setIsSearchPending(false);
      }
      if (!isSearchMode) {
        setSearchResults(EMPTY_RESULTS);
        setIsLoadingSearch(false);
        setIsSearchPending(false);
        setLoadError(null);
      }
      return;
    }

    clearSearchTimer();
    setIsSearchPending(true);
    searchTimerRef.current = setTimeout(() => {
      void runSearch(trimmedQuery);
      searchTimerRef.current = null;
    }, SEARCH_DEBOUNCE_MS);
  }, [clearSearchTimer, enableImeFix, isComposing, isFocused, isSearchMode, runSearch, trimmedQuery]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== '/'
        || event.metaKey
        || event.ctrlKey
        || event.altKey
        || event.shiftKey
        || event.isComposing
      ) {
        return;
      }

      if (isTypingElement(event.target)) {
        return;
      }

      event.preventDefault();
      clearCloseTimer();
      setIsDropdownOpen(true);
      setIsFocused(true);
      focusSearchInput();
      startWarmup();
      void loadRecentItems();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [clearCloseTimer, focusSearchInput, loadRecentItems, startWarmup]);

  const recentSections = useMemo<DropdownSection[]>(() => {
    const sections: DropdownSection[] = [];

    if (recentItems.repositories.length > 0) {
      sections.push({
        title: labels.recentRepositories,
        options: recentItems.repositories.map((repository) => ({
          value: getOptionValue({ type: 'repository', ...repository }),
          item: { type: 'repository', ...repository },
          label: repository.name,
        })),
      });
    }

    if (recentItems.projects.length > 0) {
      sections.push({
        title: labels.recentProjects,
        options: recentItems.projects.map((project) => ({
          value: getOptionValue({ type: 'project', ...project }),
          item: { type: 'project', ...project },
          label: project.name,
        })),
      });
    }

    return sections;
  }, [labels.recentProjects, labels.recentRepositories, recentItems.projects, recentItems.repositories]);

  const searchSections = useMemo<DropdownSection[]>(() => {
    if (!isSearchMode) {
      return [];
    }

    const sections: DropdownSection[] = [];

    if (searchResults.repositories.length > 0) {
      const repositories = searchResults.repositories;
      sections.push({
        title: labels.repositoryResultsTitle(trimmedQuery),
        options: repositories.map((repository) => ({
          value: getOptionValue({ type: 'repository', ...repository }),
          item: { type: 'repository', ...repository },
          label: repository.name,
        })),
      });
    }

    if (searchResults.projects.length > 0) {
      const projects = searchResults.projects;
      sections.push({
        title: labels.projectResultsTitle(trimmedQuery),
        options: projects.map((project) => ({
          value: getOptionValue({ type: 'project', ...project }),
          item: { type: 'project', ...project },
          label: project.name,
        })),
      });
    }

    return sections;
  }, [
    isSearchMode,
    labels,
    searchResults.projects,
    searchResults.repositories,
    trimmedQuery,
  ]);

  const dropdownSections = isSearchMode ? searchSections : recentSections;

  const options = dropdownSections.flatMap(section => section.options);
  const activeOption = options.find(option => option.value === activeValue) ?? options[0];

  const isSearchLoadingState = isSearchPending || isLoadingSearch;

  const notFoundContent = useMemo(() => {
    if (isSearchMode && isSearchLoadingState) {
      return (
        <div className={styles.emptyState}>
          <span className={styles.loadingState}>
            <Spin size="small" />
          </span>
        </div>
      );
    }

    if (!isSearchMode && isLoadingRecent && recentSections.length === 0) {
      return (
        <div className={styles.emptyState}>
          <span className={styles.loadingState}>
            <Spin size="small" />
          </span>
        </div>
      );
    }

    if (loadError && (isSearchMode || recentSections.length === 0)) {
      return <div className={styles.emptyState}>{loadError}</div>;
    }

    if (isSearchMode && !isSearchLoadingState && !loadError && searchSections.length === 0) {
      return <div className={styles.emptyState}>{labels.noResults}</div>;
    }

    return null;
  }, [
    isLoadingRecent,
    isSearchLoadingState,
    isSearchMode,
    labels.noResults,
    loadError,
    recentSections.length,
    searchSections.length,
  ]);

  const shouldShowDropdown = isDropdownOpen && (dropdownSections.length > 0 || notFoundContent !== null);

  const handleSelect = useCallback((item: HeaderSearchSelectableItem) => {
    containerRef.current?.querySelector('input')?.blur();
    clearCloseTimer();
    clearSearchTimer();
    setInputValue('');
    setSearchResults(EMPTY_RESULTS);
    setLoadError(null);
    setIsLoadingSearch(false);
    setIsSearchPending(false);
    setIsFocused(false);
    actions.onSelectItem(item);
    setIsDropdownOpen(false);
  }, [actions, clearCloseTimer, clearSearchTimer]);

  const handleFocus = useCallback(() => {
    setActiveValue(null);
    clearCloseTimer();
    setIsFocused(true);
    setIsDropdownOpen(true);
    startWarmup();

    if (!trimmedQuery) {
      void loadRecentItems();
      return;
    }

    void runSearch(trimmedQuery);
  }, [clearCloseTimer, loadRecentItems, runSearch, startWarmup, trimmedQuery]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setIsDropdownOpen(false);
      closeTimerRef.current = null;
    }, 200);
  }, [clearCloseTimer]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || isComposing) {
      return;
    }

    if (event.key === 'Escape') {
      event.currentTarget.blur();
      clearCloseTimer();
      setIsDropdownOpen(false);
      return;
    }

    if (activeOption && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = options[(options.indexOf(activeOption) + step + options.length) % options.length];
      setActiveValue(next.value);
      document.getElementById(`${listId}-${next.value}`)?.scrollIntoView({ block: 'nearest' });
      return;
    }

    if (event.key === 'Enter' && activeOption) {
      event.preventDefault();
      document.getElementById(`${listId}-${activeOption.value}`)?.click();
      return;
    }

    if (event.key === 'Enter' && trimmedQuery) {
      clearSearchTimer();
      setSearchResults(EMPTY_RESULTS);
      setLoadError(null);
      setIsSearchPending(false);
      void runSearch(trimmedQuery);
      setIsDropdownOpen(true);
    }
  };

  const handleInputChange = useCallback((nextValue: string) => {
    const nextTrimmedValue = nextValue.trim();

    clearCloseTimer();
    searchRequestIdRef.current += 1;
    setActiveValue(null);
    setInputValue(nextValue);
    setIsDropdownOpen(true);
    setLoadError(null);

    if (!nextTrimmedValue) {
      clearSearchTimer();
      setSearchResults(EMPTY_RESULTS);
      setIsLoadingSearch(false);
      setIsSearchPending(false);
      void loadRecentItems();
      return;
    }

    setSearchResults(EMPTY_RESULTS);
    setIsSearchPending(!(enableImeFix && isComposing));
    startWarmup();
  }, [clearCloseTimer, clearSearchTimer, enableImeFix, isComposing, loadRecentItems, startWarmup]);

  const handleCompositionStart = useCallback(() => {
    if (!enableImeFix) {
      return;
    }

    // Windows IME에서는 조합 중 검색 트리거를 늦춰야 후보창/입력값이 덜 흔들린다.
    clearSearchTimer();
    setIsComposing(true);
    setIsSearchPending(false);
  }, [clearSearchTimer, enableImeFix]);

  const handleCompositionEnd = useCallback((event: React.CompositionEvent<HTMLInputElement>) => {
    if (!enableImeFix) {
      return;
    }

    setIsComposing(false);
    handleInputChange(event.currentTarget.value);
  }, [enableImeFix, handleInputChange]);

  return (
    <div ref={containerRef} className={styles.root} style={styleVars}>
      <div
        className={isDropdownOpen ? `${styles.field} ${styles.panel}` : styles.field}
        data-cursor-tip={isDropdownOpen ? undefined : 'search'}
      >
        <Input
          readOnly={!isClientReady}
          value={inputValue}
          variant='borderless'
          role='combobox'
          aria-label={placeholder}
          aria-expanded={shouldShowDropdown}
          aria-controls={shouldShowDropdown ? listId : undefined}
          aria-activedescendant={shouldShowDropdown && activeOption ? `${listId}-${activeOption.value}` : undefined}
          placeholder={isDropdownOpen ? labels.activePlaceholder ?? placeholder : placeholder}
          styles={inputSemanticStyles}
          classNames={{
            root: styles.input,
            input: styles.inputElement,
          }}
          suffix={isDropdownOpen
            ? <SearchOutlined className={styles.searchIcon} aria-hidden />
            : <span className={styles.shortcutBadge}>/</span>}
          onChange={(event) => handleInputChange(event.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
        />
        {shouldShowDropdown && (
          <div id={listId} className={styles.popup} role='listbox' aria-label={placeholder}>
            {dropdownSections.length > 0 ? dropdownSections.map((section) => (
              <div key={section.title} role='group' aria-label={section.title}>
                <div className={styles.sectionTitle}>{section.title}</div>
                {section.options.map((option) => (
                  <button
                    key={option.value}
                    id={`${listId}-${option.value}`}
                    type='button'
                    role='option'
                    aria-selected={option === activeOption}
                    tabIndex={-1}
                    {...unsavedChangesNavigationProps}
                    className={styles.optionButton}
                    onMouseMove={() => setActiveValue(option.value)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelect(option.item)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )) : notFoundContent}
          </div>
        )}
      </div>
    </div>
  );
}

export type { HeaderRepositorySearchLabels, HeaderRepositorySearchProps };
