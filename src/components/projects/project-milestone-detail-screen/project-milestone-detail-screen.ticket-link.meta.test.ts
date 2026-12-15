import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const detailContentSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-detail-screen/MilestoneDetailContent.tsx'),
  'utf8',
);

const detailModelSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-detail-screen/model.ts'),
  'utf8',
);

const browserScreenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('milestone detail ticket name uses button wrappers for drawer selection flow', () => {
  assert.match(detailContentSource, /<button[\s\S]*className=\{classNames\.ticketNameButton\}/);
  assert.doesNotMatch(detailContentSource, /href=\{row\.href\}/);
  assert.doesNotMatch(detailContentSource, /<a[\s\S]*className=\{classNames\.ticketNameButton\}/);
});

test('milestone detail ticket rows do not require href metadata for drawer selection flow', () => {
  assert.doesNotMatch(detailModelSource, /ticketRows:\s*summary\.tickets\.map\([\s\S]*?\bhref:/);
});

test('milestone drawer ticket name button uses the standard text color token', () => {
  const buttonBlock = browserScreenCssSource.match(/\.detailTicketNameButton\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(buttonBlock, /color:\s*var\(--milestone-timeline-bar-text\);/);
});
