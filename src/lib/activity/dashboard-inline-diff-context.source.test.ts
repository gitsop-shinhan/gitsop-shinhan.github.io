import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/dashboard/activity/_components/DashboardActivityPageContent.tsx',
  ),
  'utf8',
);

test('dashboard activity page injects inline diff context for positioned activity comments', () => {
  assert.match(source, /useDashboardActivityInlineDiffContext/);
  assert.match(source, /const inlineDiffContextByThreadId = useDashboardActivityInlineDiffContext\(filteredThreads\)/);
  assert.match(source, /inlineDiffContextByThreadId,/);
});
