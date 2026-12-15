import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_actions/project-milestone-browser.actions.ts',
  ),
  'utf8',
);

test('milestone browser reset actions resolve the current date at click time', () => {
  const currentDateCalls = actionsSource.match(/setReferenceDate\(new Date\(\)\);/g) ?? [];

  assert.ok(currentDateCalls.length >= 2);
  assert.doesNotMatch(actionsSource, /setReferenceDate\(now\);/);
});

test('milestone browser reset actions keep a buffered timeline window', () => {
  assert.match(
    actionsSource,
    /const DEFAULT_TIMELINE_WINDOW_EXPANSION = \{\s*prevChunks: 1,\s*nextChunks: 1,\s*\};/,
  );

  const resetWindowCalls = actionsSource.match(
    /setTimelineWindowExpansion\(getDefaultTimelineWindowExpansion\(\)\);/g,
  ) ?? [];

  assert.ok(resetWindowCalls.length >= 5);
});
