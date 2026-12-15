import assert from 'node:assert/strict';
import test from 'node:test';

import { buildDashboardActivityScopeQuery } from './dashboard-query.ts';

test('project task filter queries TICKET objects', () => {
  assert.deepEqual(
    buildDashboardActivityScopeQuery({
      primaryTab: 'project',
      secondaryFilter: 'task',
      currentUserId: 'user-1',
    }),
    {
      userId: 'user-1',
      object: 'TICKET',
    },
  );
});

test('project comment filter queries TICKET_COMMENT objects', () => {
  assert.deepEqual(
    buildDashboardActivityScopeQuery({
      primaryTab: 'project',
      secondaryFilter: 'comment',
      currentUserId: 'user-1',
    }),
    {
      userId: 'user-1',
      object: 'TICKET_COMMENT',
    },
  );
});
