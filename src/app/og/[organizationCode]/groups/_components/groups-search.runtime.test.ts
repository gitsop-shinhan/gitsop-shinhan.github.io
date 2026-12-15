import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGroupsAllTabCount,
  shouldShowGroupsSearchApprovedTag,
} from './groups-search.runtime.ts';

test('buildGroupsAllTabCount uses repository and group totals while searching', () => {
  assert.equal(
    buildGroupsAllTabCount({
      isSearchResultsMode: true,
      browseTotalCount: 12,
      searchRepositoriesLength: 4,
      searchGroupsLength: 3,
    }),
    7,
  );
});

test('buildGroupsAllTabCount falls back to browse total outside search mode', () => {
  assert.equal(
    buildGroupsAllTabCount({
      isSearchResultsMode: false,
      browseTotalCount: 12,
      searchRepositoriesLength: 4,
      searchGroupsLength: 3,
    }),
    12,
  );
});

test('shouldShowGroupsSearchApprovedTag keeps the label for repositories created exactly 30 days ago', () => {
  assert.equal(
    shouldShowGroupsSearchApprovedTag({
      createdAt: '2026-03-07T00:00:00.000Z',
      nowTimestamp: new Date('2026-04-06T00:00:00.000Z').getTime(),
    }),
    true,
  );
});

test('shouldShowGroupsSearchApprovedTag hides the label once the repository is older than 30 days', () => {
  assert.equal(
    shouldShowGroupsSearchApprovedTag({
      createdAt: '2026-03-06T23:59:59.999Z',
      nowTimestamp: new Date('2026-04-06T00:00:00.000Z').getTime(),
    }),
    false,
  );
});

test('shouldShowGroupsSearchApprovedTag hides the label when createdAt is missing or invalid', () => {
  assert.equal(
    shouldShowGroupsSearchApprovedTag({
      createdAt: '',
      nowTimestamp: new Date('2026-04-06T00:00:00.000Z').getTime(),
    }),
    false,
  );

  assert.equal(
    shouldShowGroupsSearchApprovedTag({
      createdAt: 'not-a-date',
      nowTimestamp: new Date('2026-04-06T00:00:00.000Z').getTime(),
    }),
    false,
  );
});
