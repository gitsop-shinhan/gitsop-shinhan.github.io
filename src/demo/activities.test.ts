import assert from 'node:assert/strict';
import test from 'node:test';
import { extractInlineDiffContextFromPatch } from '../lib/activity/dashboard-inline-diff-context.ts';
import { buildDashboardActivityScopeQuery } from '../lib/activity/dashboard-query.ts';
import { demoResponse } from './fixtures.ts';
import type { activities } from './activities.ts';
import type { ReviewPosition } from '../types/review.ts';

function feed(query = {}): typeof activities {
  return JSON.parse(JSON.stringify(demoResponse('get', '/user/activity', query))).result.activityList;
}

test('activity filters return repository and project events from the same timeline', () => {
  const all = feed();
  assert.equal(new Set(all.map(item => item.id)).size, all.length);
  for (const primaryTab of ['git', 'project'] as const) {
    const filters = primaryTab === 'git'
      ? ['mr', 'branch', 'comment', 'pipeline', 'security'] as const
      : ['task', 'milestone', 'comment'] as const;
    for (const secondaryFilter of filters) {
      const query = buildDashboardActivityScopeQuery({ primaryTab, secondaryFilter });
      const matches = feed(query);
      assert.ok(matches.length > 0, primaryTab + '/' + secondaryFilter);
      assert.deepEqual(matches, all.filter(item => query.object?.split(',').includes(item.object)));
    }
  }
  assert.ok(all.some(item => item.actor === 'BOT' && item.comments?.reviewText?.comment?.includes('AI Code Review')));
});

test('inline feedback points to a line in the same merge request patch', () => {
  const [item] = feed({ object: 'DIFF_COMMENT' });
  const position = item.comments?.reviewText?.position as ReviewPosition;
  const path = `/git/projects/${item.projectId}/merge/requests/${item.mrInfoSeq}/newdiff`;
  const { MRdiff, MRdiffRef } = JSON.parse(JSON.stringify(demoResponse('get', path))).result;
  assert.equal(position.headSha, MRdiffRef.head_sha);
  assert.equal(position.newPath, MRdiff[0].new_path);
  assert.ok(extractInlineDiffContextFromPatch(MRdiff[0].diff, position)?.newCode.includes('approvalStatusLabel'));
});
