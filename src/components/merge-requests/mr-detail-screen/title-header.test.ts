import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/index.tsx',
  ),
  'utf8',
);

const mrDetailScreenCss = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/mr-detail-screen.module.css',
  ),
  'utf8',
);

test('mr detail title next to the back button does not use a dedicated pageTitle class', () => {
  assert.match(mrDetailScreenSource, /<Title level=\{3\}>/);
  assert.doesNotMatch(mrDetailScreenSource, /className=\{styles\.pageTitle\}/);
  assert.doesNotMatch(mrDetailScreenCss, /\.pageTitle\s*\{/);
});

test('mr detail title row resets the Ant Typography margin so the back button and title stay vertically centered', () => {
  assert.match(
    mrDetailScreenCss,
    /\.titleLead\s+:global\(\.ant-typography\)\s*\{[\s\S]*margin:\s*0\s*!important;[\s\S]*\}/,
  );
});

test('mr detail meta branch pair does not enforce a minimum width in the header row', () => {
  const metaBranchPairBlock = mrDetailScreenCss.match(
    /\.metaBranchPair\s*\{[\s\S]*?\n\}/,
  )?.[0] ?? '';

  assert.doesNotMatch(metaBranchPairBlock, /min-width:/);
  assert.match(metaBranchPairBlock, /max-width:\s*420px;/);
});
