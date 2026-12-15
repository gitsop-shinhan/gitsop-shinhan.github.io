import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/tickets/[ticketId]/_components/ProjectMilestoneTicketDetailPageContent.tsx',
  ),
  'utf8',
);

test('standalone PMS ticket detail resolves MR repository project from query params or MR info response, not activity thread project ids', () => {
  assert.match(source, /const projectIdFromQuery = useMemo\(\(\) => toPositiveInteger\(/);
  assert.doesNotMatch(source, /resolveProjectIdFromActivityThreads/);
  assert.match(source, /let resolvedLinkedProjectId = projectIdFromQuery;/);
  assert.match(source, /if \(!resolvedLinkedProjectId\) \{/);
  assert.match(source, /getGitMergeRequestsRequestId\(getApiClient\(\),\s*\{/);
});
