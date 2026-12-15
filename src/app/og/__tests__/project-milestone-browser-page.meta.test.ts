import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/page.tsx',
  ),
  'utf8',
);

test('milestone browser page stays thin without forwarding debug mode query params', () => {
  assert.doesNotMatch(pageSource, /fetchMilestoneBrowserProjects/);
  assert.doesNotMatch(pageSource, /buildMilestoneTimelineHeader/);
  assert.doesNotMatch(pageSource, /searchParams:\s*Promise<Record<string,\s*SearchParamValue>>/);
  assert.doesNotMatch(pageSource, /const resolvedSearchParams = await searchParams;/);
  assert.doesNotMatch(pageSource, /debugMode/);
  assert.match(pageSource, /return <ProjectMilestoneBrowserPageContent \/>;/);
});
