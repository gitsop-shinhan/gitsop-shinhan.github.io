import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('MR detail splits rebase hint when mergeError requires local rebase', () => {
  assert.match(screenSource, /const requiresLocalRebase = resolvedData\.mr\.mergeError\?\.toLowerCase\(\)\.includes\('rebase locally'\) \?\? false;/);
  assert.match(screenSource, /mergePanelState === 'rebase' \? requiresLocalRebase\s*\? t\('detail\.rebaseRequiredLocalHint'\)\s*:\s*t\('detail\.rebaseRequiredHint'\)/);
});
