import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGroupsBrowsePathFromLevel,
  getNextGroupsBrowseLevelFromGroupClick,
} from './group-browse-route.ts';

test('buildGroupsBrowsePathFromLevel returns the groups home path for root level', () => {
  assert.equal(
    buildGroupsBrowsePathFromLevel({
      organizationCode: 'acme',
      browseLevel: { level: 'root' },
    }),
    '/og/acme/groups',
  );
});

test('buildGroupsBrowsePathFromLevel returns the root-group path', () => {
  assert.equal(
    buildGroupsBrowsePathFromLevel({
      organizationCode: 'acme',
      browseLevel: {
        level: 'rootGroup',
        rootGroupName: 'platform',
      },
    }),
    '/og/acme/groups/platform',
  );
});

test('buildGroupsBrowsePathFromLevel returns the subgroup path', () => {
  assert.equal(
    buildGroupsBrowsePathFromLevel({
      organizationCode: 'acme',
      browseLevel: {
        level: 'subGroup',
        rootGroupName: 'platform',
        subGroupName: 'backend',
      },
    }),
    '/og/acme/groups/platform/backend',
  );
});

test('getNextGroupsBrowseLevelFromGroupClick promotes root to root-group browsing', () => {
  assert.deepEqual(
    getNextGroupsBrowseLevelFromGroupClick(
      { level: 'root' },
      { id: 101, name: 'platform' },
    ),
    {
      level: 'rootGroup',
      rootGroupId: 101,
      rootGroupName: 'platform',
    },
  );
});

test('getNextGroupsBrowseLevelFromGroupClick promotes root-group to subgroup browsing', () => {
  assert.deepEqual(
    getNextGroupsBrowseLevelFromGroupClick(
      {
        level: 'rootGroup',
        rootGroupId: 101,
        rootGroupName: 'platform',
      },
      { id: 202, name: 'backend' },
    ),
    {
      level: 'subGroup',
      rootGroupId: 101,
      rootGroupName: 'platform',
      subGroupId: 202,
      subGroupName: 'backend',
    },
  );
});

test('getNextGroupsBrowseLevelFromGroupClick does not advance past subgroup browsing', () => {
  assert.equal(
    getNextGroupsBrowseLevelFromGroupClick(
      {
        level: 'subGroup',
        rootGroupId: 101,
        rootGroupName: 'platform',
        subGroupId: 202,
        subGroupName: 'backend',
      },
      { id: 303, name: 'ignored' },
    ),
    null,
  );
});
