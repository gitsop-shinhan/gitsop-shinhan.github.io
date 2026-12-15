import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveUserActivityList } from './user-activity-list.ts';

test('resolveUserActivityList returns items when result.activityList is an array', () => {
  const list = resolveUserActivityList({
    result: {
      activityList: [
        { id: 1, actor: 'SYSTEM', object: 'TASK', action: 'UPDATED' },
      ],
    },
  });

  assert.equal(list.length, 1);
  assert.equal(list[0]?.id, 1);
});

test('resolveUserActivityList returns items when activityList is wrapped with list', () => {
  const list = resolveUserActivityList({
    result: {
      activityList: {
        list: [
          { id: 11, actor: 'USER', object: 'COMMENT', action: 'ADDED' },
        ],
      },
    },
  });

  assert.equal(list.length, 1);
  assert.equal(list[0]?.id, 11);
});

test('resolveUserActivityList returns items when activityList is wrapped with activityList', () => {
  const list = resolveUserActivityList({
    result: {
      activityList: {
        activityList: [
          { id: 21, actor: 'SYSTEM', object: 'MR', action: 'CREATED' },
        ],
      },
    },
  });

  assert.equal(list.length, 1);
  assert.equal(list[0]?.id, 21);
});

test('resolveUserActivityList returns empty array for invalid response shapes', () => {
  assert.deepEqual(resolveUserActivityList(undefined), []);
  assert.deepEqual(resolveUserActivityList({ result: {} }), []);
  assert.deepEqual(resolveUserActivityList({ result: { activityList: null } }), []);
});
