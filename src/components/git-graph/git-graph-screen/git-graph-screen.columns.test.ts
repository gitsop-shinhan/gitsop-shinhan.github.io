import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/git-graph/git-graph-screen/git-graph-screen.tsx'),
  'utf8',
);

const screenCssSource = readFileSync(
  join(process.cwd(), 'src/components/git-graph/git-graph-screen/git-graph-screen.module.css'),
  'utf8',
);

test('git graph screen narrows commit title and widens commit sha without changing graph refs', () => {
  assert.doesNotMatch(screenSource, /title:\s*'Commit 메시지'[\s\S]{0,80}width:\s*\d+,/);
  assert.match(screenSource, /title:\s*'Commit SHA'[\s\S]*width:\s*140,/);
  assert.match(screenSource, /<ShiTagLabel\s+type="commit"\s+value=\{value \|\| '-'\}\s+className=\{styles\.shaLabel\}/);
  assert.match(screenCssSource, /\.shaLabel\s*\{[\s\S]*max-width:\s*none;/);
});
