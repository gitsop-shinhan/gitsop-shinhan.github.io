import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveProjectMrProjectId } from './project-mr-project-id.ts';

test('resolveProjectMrProjectId prefers the MR project id over the route project id', () => {
  const projectId = resolveProjectMrProjectId({
    routeProjectId: 759,
    mrProjectId: '313',
  });

  assert.equal(projectId, 313);
});

test('resolveProjectMrProjectId falls back to the route project id when the MR project id is missing', () => {
  const projectId = resolveProjectMrProjectId({
    routeProjectId: 759,
    mrProjectId: undefined,
  });

  assert.equal(projectId, 759);
});
