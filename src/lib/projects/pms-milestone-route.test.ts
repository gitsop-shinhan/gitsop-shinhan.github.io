import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildPmsMilestoneDetailPath,
  buildPmsMilestoneQueryString,
  parsePmsMilestoneRoute,
} from './pms-milestone-route.ts';

test('parsePmsMilestoneRoute keeps explicit ids and route milestone id stable', () => {
  const searchParams = new URLSearchParams({
    pmsId: '7',
  });

  const parsed = parsePmsMilestoneRoute('11', searchParams);

  assert.deepEqual(parsed, {
    explicitPmsId: 7,
    routeMilestoneId: 11,
    shouldTryApi: true,
  });
});

test('milestone detail path and query string are built under milestones route', () => {
  assert.equal(buildPmsMilestoneDetailPath('Gitlab', 11), '/og/Gitlab/projects/milestones/11');
  assert.equal(buildPmsMilestoneQueryString({ pmsId: 7 }), '?pmsId=7');
  assert.equal(buildPmsMilestoneQueryString({ pmsId: 7, view: 'list' }), '?pmsId=7&view=list');
});
