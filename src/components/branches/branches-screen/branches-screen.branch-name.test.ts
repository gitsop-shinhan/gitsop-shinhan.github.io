import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/branches/branches-screen/index.tsx'),
  'utf8',
);

const screenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/branches/branches-screen/branches-screen.module.css',
  ),
  'utf8',
);

test('branches screen renders branch names as clickable plain text instead of ShiTagLabel tags', () => {
  assert.doesNotMatch(screenSource, /type="branch_single"/);
  assert.match(screenSource, /<button[\s\S]*className=\{styles\.branchNameButton\}/);
  assert.match(screenSource, /onClick=\{\(\) => actions\.onSelectBranch\(record\.name\)\}/);
  assert.match(screenSource, /<span className=\{styles\.branchNameText\} title=\{record\.name\}>/);
  assert.match(screenCssSource, /\.branchNameButton\s*\{/);
  assert.match(screenCssSource, /\.branchNameText\s*\{[\s\S]*font-family:\s*var\(--font-family-code-stack\);/);
});
