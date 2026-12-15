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

test('ticket detail page builds linked MR route from repo base path and forces dev branch query', () => {
  assert.match(
    source,
    /import\s+\{\s*buildRepoBasePath,\s*resolveRepoRouteInfoByProjectId\s*\}\s+from\s+'@\/lib\/utils\/repo-route';/,
  );
  assert.match(
    source,
    /query\.set\('branch',\s*'dev'\);/,
  );
  assert.match(
    source,
    /const\s+resolvedRequestId\s*=\s*toPositiveInteger\(apiDetailQuery\.data\?\.routeContext\.mrInfoSeq\)\s*\?\?\s*toPositiveInteger\(normalizedMergeRequestId\);/,
  );
  assert.match(
    source,
    /router\.push\(`\$\{basePath\}\/merge-requests\/\$\{encodeURIComponent\(String\(resolvedRequestId\)\)\}\?\$\{query\.toString\(\)\}`\);/,
  );
});

test('ticket detail page falls back to MR info API when linked MR projectId is not pre-resolved', () => {
  assert.match(
    source,
    /import\s+\{\s*getApiClient,\s*getGitMergeRequestsRequestId\s*\}\s+from\s+'@\/services\/apis';/,
  );
  assert.match(
    source,
    /getGitMergeRequestsRequestId\(getApiClient\(\),\s*\{[\s\S]*pathParams:\s*\{[\s\S]*requestId:\s*resolvedRequestId[\s\S]*\}[\s\S]*\}\)/,
  );
  assert.match(
    source,
    /mrInfo\?\.prjId/,
  );
  assert.match(
    source,
    /if\s*\(!resolvedLinkedProjectId\)\s*\{\s*return;\s*\}/,
  );
});
