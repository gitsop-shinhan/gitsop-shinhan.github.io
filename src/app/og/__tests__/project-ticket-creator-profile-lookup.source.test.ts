import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const ticketDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/tickets/[ticketId]/_components/ProjectMilestoneTicketDetailPageContent.tsx',
  ),
  'utf8',
);

test('milestone ticket detail profile lookup includes ticket creator user id', () => {
  assert.match(ticketDetailPageSource, /apiDetailQuery\.data\.task\.creatorUserId/);
});
