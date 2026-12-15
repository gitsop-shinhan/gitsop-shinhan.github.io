import assert from 'node:assert/strict';
import test from 'node:test';
import { buildGroupFavoriteProjectFromBrowseLevel } from './group-favorite-payload.ts';
import {
  buildGroupsSearchHref,
  buildGroupsTabHref,
  normalizeGroupsSearchForTabHref,
} from './groups-page.query.runtime.ts';

test('buildGroupFavoriteProjectFromBrowseLevel keeps root-group favorites at the root level', () => {
  assert.deepEqual(
    buildGroupFavoriteProjectFromBrowseLevel({
      browseLevel: { level: 'root' },
      group: {
        id: 101,
        name: 'platform',
        createdAt: '2026-03-27T09:00:00+09:00',
      },
    }),
    {
      id: 101,
      name: 'platform',
      parentGroupNm: '',
      groupNm: '',
      createdAt: '2026-03-27T09:00:00+09:00',
      lastActivityAt: '',
      starCount: 0,
      favoriteType: 'root',
    },
  );
});

test('buildGroupFavoriteProjectFromBrowseLevel includes the root group name for subgroup favorites', () => {
  assert.deepEqual(
    buildGroupFavoriteProjectFromBrowseLevel({
      browseLevel: {
        level: 'rootGroup',
        rootGroupId: 101,
        rootGroupName: 'platform',
      },
      group: {
        id: 202,
        name: 'soc-portal',
        createdAt: '2026-03-27T09:00:00+09:00',
      },
    }),
    {
      id: 202,
      name: 'soc-portal',
      parentGroupNm: 'platform',
      groupNm: 'soc-portal',
      createdAt: '2026-03-27T09:00:00+09:00',
      lastActivityAt: '',
      starCount: 0,
      favoriteType: 'sub',
    },
  );
});

test('buildGroupsSearchHref moves favorites tab searches to all-tab search results', () => {
  assert.equal(
    buildGroupsSearchHref({
      pathname: '/og/Gitlab/groups',
      searchParams: {
        toString() {
          return 'tab=favorites';
        },
      },
      nextSearch: 'asc',
    }),
    '/og/Gitlab/groups?search=asc',
  );
});

test('buildGroupsTabHref keeps requested tab when switching tabs from search results', () => {
  assert.equal(
    buildGroupsTabHref({
      pathname: '/og/Gitlab/groups',
      searchParams: {
        toString() {
          return 'search=asc';
        },
      },
      nextTab: 'requested',
    }),
    '/og/Gitlab/groups?tab=requested',
  );
});

test('normalizeGroupsSearchForTabHref removes stale search on non-all tabs', () => {
  assert.equal(
    normalizeGroupsSearchForTabHref({
      pathname: '/og/Gitlab/groups',
      searchParams: {
        toString() {
          return 'tab=requested&search=asc';
        },
      },
      activeTab: 'requested',
    }),
    '/og/Gitlab/groups?tab=requested',
  );
});
