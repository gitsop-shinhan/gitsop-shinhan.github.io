import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/dashboard/page.tsx',
  ),
  'utf8',
);

test('dashboard home injects inline diff context into the activity panel using the shared hook', () => {
  assert.match(source, /useDashboardActivityInlineDiffContext/);
  assert.match(source, /const inlineDiffContextByThreadId = useDashboardActivityInlineDiffContext\(sortedActivityThreads\)/);
  assert.match(source, /inlineDiffContextByThreadId=\{inlineDiffContextByThreadId\}/);
});
