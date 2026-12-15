import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_components/ProjectMilestoneBrowserPageContent.tsx',
  ),
  'utf8',
);

test('milestone browser view mode sync does not react to local state changes while URL update is pending', () => {
  assert.match(
    pageContentSource,
    /setSelectedViewMode\(\(current\) => \(current === queryViewMode \? current : queryViewMode\)\);/,
  );
  assert.doesNotMatch(pageContentSource, /\[queryViewMode,\s*selectedViewMode\]/);
});
