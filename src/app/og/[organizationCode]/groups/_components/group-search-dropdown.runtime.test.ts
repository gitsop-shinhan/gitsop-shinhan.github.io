import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildGroupSearchSelectedDisplayValue,
  createGroupSearchResetStateOnRefocus,
  getFirstVisibleGroupSearchRepository,
  getGroupSearchBrowseStatus,
  isGroupSearchKeywordEligible,
  resolveGroupSearchEnterAction,
  resolveGroupSearchBlurRestoreValue,
  shouldHideGroupSearchDrillDownOptions,
} from './group-search-dropdown.runtime.ts';

test('buildGroupSearchSelectedDisplayValue keeps the chosen repository name visible after selection', () => {
  assert.equal(
    buildGroupSearchSelectedDisplayValue({
      type: 'repository',
      id: 101,
      name: 'GitSOP-Web',
      rootGroupName: 'Platform',
      subGroupName: 'FrontEnd',
      description: 'Git 저장소 목록 1차 UI 구현용 저장소',
      createdAt: '2026-03-10T09:00:00+09:00',
      lastActivityAt: '2026-03-11T09:00:00+09:00',
    }),
    'GitSOP-Web',
  );
});

test('createGroupSearchResetStateOnRefocus clears the selected display and restores the empty root dropdown state', () => {
  assert.deepEqual(
    createGroupSearchResetStateOnRefocus(),
    {
      selectedDisplayValue: '',
      searchValue: '',
      debouncedSearchKeyword: '',
      isSearchMode: false,
      isSearchDebouncing: false,
      dropdownLevel: { level: 'root' },
      searchResults: {
        groups: [],
        repositories: [],
      },
    },
  );
});

test('isGroupSearchKeywordEligible only allows search when the trimmed keyword reaches the minimum length', () => {
  assert.equal(isGroupSearchKeywordEligible('', 3), false);
  assert.equal(isGroupSearchKeywordEligible('ab', 3), false);
  assert.equal(isGroupSearchKeywordEligible(' abc ', 3), true);
});

test('resolveGroupSearchBlurRestoreValue restores the last selected repository name when there is no submitted query', () => {
  assert.equal(
    resolveGroupSearchBlurRestoreValue({
      submittedQuery: '',
      selectedDisplayValue: 'GitSOP-Web',
    }),
    'GitSOP-Web',
  );
});

test('resolveGroupSearchBlurRestoreValue falls back to the submitted query when there is no selected repository display', () => {
  assert.equal(
    resolveGroupSearchBlurRestoreValue({
      submittedQuery: 'platform',
      selectedDisplayValue: '',
    }),
    'platform',
  );
});

test('getGroupSearchBrowseStatus keeps drill-down loading ahead of an empty-result state', () => {
  assert.equal(
    getGroupSearchBrowseStatus({
      dropdownLevel: { level: 'root' },
      emptyFocusMode: 'hint',
      isLoadingRoot: false,
      isLoadingDrillDown: true,
      hasSnapshot: true,
      hasLoadError: false,
      rootGroupCount: 0,
    }),
    'loading',
  );
});

test('getGroupSearchBrowseStatus does not show the minimum-length hint in root browse mode', () => {
  assert.equal(
    getGroupSearchBrowseStatus({
      dropdownLevel: { level: 'root' },
      emptyFocusMode: 'rootBrowse',
      isLoadingRoot: false,
      isLoadingDrillDown: false,
      hasSnapshot: false,
      hasLoadError: false,
      rootGroupCount: 0,
    }),
    null,
  );
});

test('shouldHideGroupSearchDrillDownOptions hides browse options while drill-down data is loading', () => {
  assert.equal(
    shouldHideGroupSearchDrillDownOptions({
      isSearchMode: false,
      isLoadingDrillDown: true,
    }),
    true,
  );
  assert.equal(
    shouldHideGroupSearchDrillDownOptions({
      isSearchMode: false,
      isLoadingDrillDown: false,
    }),
    false,
  );
});

test('getFirstVisibleGroupSearchRepository returns the first visible repository in search mode', () => {
  assert.deepEqual(
    getFirstVisibleGroupSearchRepository({
      isSearchMode: true,
      dropdownLevel: { level: 'root' },
      scopedSearchRepositories: [
        {
          id: 101,
          name: 'GitSOP-Web',
          rootGroupName: 'Platform',
          subGroupName: 'FrontEnd',
          description: 'Git 저장소 목록 1차 UI 구현용 저장소',
          createdAt: '2026-03-10T09:00:00+09:00',
          lastActivityAt: '2026-03-11T09:00:00+09:00',
        },
      ],
      repositories: [],
    }),
    {
      id: 101,
      name: 'GitSOP-Web',
      rootGroupName: 'Platform',
      subGroupName: 'FrontEnd',
      description: 'Git 저장소 목록 1차 UI 구현용 저장소',
      createdAt: '2026-03-10T09:00:00+09:00',
      lastActivityAt: '2026-03-11T09:00:00+09:00',
    },
  );
});

test('resolveGroupSearchEnterAction selects the first visible repository when configured for repository-first enter', () => {
  assert.deepEqual(
    resolveGroupSearchEnterAction({
      enterKeyMode: 'selectFirstVisibleRepository',
      isLoading: false,
      firstVisibleRepository: {
        id: 101,
        name: 'GitSOP-Web',
        rootGroupName: 'Platform',
        subGroupName: 'FrontEnd',
        description: 'Git 저장소 목록 1차 UI 구현용 저장소',
        createdAt: '2026-03-10T09:00:00+09:00',
        lastActivityAt: '2026-03-11T09:00:00+09:00',
      },
      searchKeyword: 'git',
    }),
    {
      type: 'selectRepository',
      repository: {
        id: 101,
        name: 'GitSOP-Web',
        rootGroupName: 'Platform',
        subGroupName: 'FrontEnd',
        description: 'Git 저장소 목록 1차 UI 구현용 저장소',
        createdAt: '2026-03-10T09:00:00+09:00',
        lastActivityAt: '2026-03-11T09:00:00+09:00',
      },
    },
  );
});

test('resolveGroupSearchEnterAction clears and blurs when repository-first enter has no visible repository', () => {
  assert.deepEqual(
    resolveGroupSearchEnterAction({
      enterKeyMode: 'selectFirstVisibleRepository',
      isLoading: false,
      firstVisibleRepository: null,
      searchKeyword: 'platform',
    }),
    {
      type: 'clearAndBlur',
    },
  );
});
