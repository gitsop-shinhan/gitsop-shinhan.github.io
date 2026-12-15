import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-feed-screen/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-feed-screen/dashboard-activity-feed-screen.module.css'),
  'utf8',
);

test('activity feed centers up to 1064px of content with at least 16px on each side', () => {
  assert.doesNotMatch(source, /content-1064-fixed/);
  assert.match(cssSource, /--activity-gutter:\s*16px;/);
  assert.match(cssSource, /width:\s*calc\(100% - 2 \* var\(--activity-gutter\)\);/);
  assert.match(cssSource, /\.screen\s*\{[\s\S]*max-width:\s*1064px;/);
  assert.match(cssSource, /\.screen\s*\{[\s\S]*margin:\s*0 auto;/);
});
