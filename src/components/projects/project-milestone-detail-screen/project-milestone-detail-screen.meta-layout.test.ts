import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-detail-screen/MilestoneDetailContent.tsx'),
  'utf8',
);

test('milestone detail meta row renders status tag ahead of creator and timestamps', () => {
  const headerBlock = source.match(
    /<header className=\{classNames\.header\}>[\s\S]*?<\/header>/,
  )?.[0] ?? '';

  assert.match(
    headerBlock,
    /<CommonStatusTag[\s\S]*?tone=\{getStatusTone\(data\.status\)\}[\s\S]*?label=\{statusLabelMap\[data\.status\]\}/,
  );
  assert.match(headerBlock, /data\.metaItems\.map/);
});

test('milestone detail progress header no longer renders a duplicate status tag', () => {
  const progressSectionBlock = source.match(
    /<section className=\{classNames\.summaryCard\}>[\s\S]*?<\/section>/,
  )?.[0] ?? '';

  assert.match(progressSectionBlock, /<span className=\{classNames\.progressLabel\}>\{t\('progressLabel'\)\}<\/span>/);
  assert.doesNotMatch(progressSectionBlock, /<CommonStatusTag/);
});

test('milestone detail ticket progress column uses ShiTagBasicStatus with darkneutral tone', () => {
  assert.match(
    source,
    /import\s+ShiTagBasicStatus(?:,\s*\{\s*type\s+ShiTagBasicStatusTone\s*\})?\s+from\s+'@\/components\/common\/shi-tag\/basic-status';/,
  );
  assert.match(
    source,
    /title:\s*t\('columns\.progressStatus'\)[\s\S]*?<ShiTagBasicStatus[\s\S]*?tone='darkneutral'[\s\S]*?value=\{row\.progressBoardName\?\.trim\(\)\s*\|\|\s*progressLabelMap\[row\.progressStatus\]\}/,
  );
});

test('milestone detail ticket priority column uses ShiTagBasicStatus', () => {
  assert.match(
    source,
    /title:\s*t\('columns\.priority'\)[\s\S]*?<ShiTagBasicStatus[\s\S]*?tone=\{getPriorityTone\(value\)\}[\s\S]*?value=\{priorityLabelMap\[value\]\}/,
  );
});
