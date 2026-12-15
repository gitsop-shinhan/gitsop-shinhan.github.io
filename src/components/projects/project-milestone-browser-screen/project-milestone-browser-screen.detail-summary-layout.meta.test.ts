import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('milestone detail drawer summary matches the figma top-divider layout', () => {
  const summaryCardBlock = css.match(/\.detailDrawerSummaryCard\s*\{[^}]+\}/)?.[0] ?? '';
  const progressSectionBlock = css.match(/\.detailDrawerProgressSection\s*\{[^}]+\}/)?.[0] ?? '';
  const progressBarBlock = css.match(/\.detailDrawerProgressBar\s*\{[^}]+\}/)?.[0] ?? '';
  const infoGridBlock = css.match(/\.detailDrawerInfoGrid\s*\{[^}]+\}/)?.[0] ?? '';
  const infoItemBlock = css.match(/\.detailDrawerInfoItem\s*\{[^}]+\}/)?.[0] ?? '';
  const secondaryInfoValueBlock = css.match(/\.detailDrawerInfoItem\[data-tone='secondary'\] \.detailDrawerInfoValue\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(summaryCardBlock, /border-top:\s*1px solid var\(--milestone-border-color\);/);
  assert.match(summaryCardBlock, /border-right:\s*0;/);
  assert.match(summaryCardBlock, /border-bottom:\s*0;/);
  assert.match(summaryCardBlock, /border-left:\s*0;/);
  assert.match(summaryCardBlock, /border-radius:\s*0;/);
  assert.match(summaryCardBlock, /background:\s*transparent;/);

  assert.match(progressSectionBlock, /grid-template-columns:\s*52px 306px auto;/);
  assert.match(progressBarBlock, /width:\s*306px;/);
  assert.match(progressBarBlock, /max-width:\s*306px;/);
  assert.match(infoGridBlock, /grid-template-columns:\s*minmax\(0,\s*1fr\);/);
  assert.match(infoItemBlock, /grid-template-columns:\s*52px minmax\(0,\s*1fr\);/);
  assert.match(secondaryInfoValueBlock, /color:\s*var\(--milestone-text-secondary\);/);
});
