import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const milestoneBrowserScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/index.tsx'),
  'utf8',
);

const milestoneDetailContentSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-detail-screen/MilestoneDetailContent.tsx'),
  'utf8',
);

const ticketDetailContentSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-ticket-detail-screen/TicketDetailContent.tsx'),
  'utf8',
);

test('browser progress value uses AntD Progress instead of a custom fill div', () => {
  assert.match(milestoneBrowserScreenSource, /<Progress[\s\S]*showInfo=\{false\}/);
  assert.doesNotMatch(milestoneBrowserScreenSource, /className=\{styles\.progressFill\}\s+style=\{\{ width: `\$\{percent\}%` \}\}/);
});

test('milestone detail summary uses AntD Progress instead of a custom fill div', () => {
  assert.match(milestoneDetailContentSource, /<Progress[\s\S]*showInfo=\{false\}/);
  assert.doesNotMatch(milestoneDetailContentSource, /className=\{classNames\.progressBarFill\}\s+style=\{\{ width: `\$\{data\.progressPercent\}%` \}\}/);
});

test('ticket detail linked milestone uses AntD Progress instead of a custom fill span', () => {
  assert.match(ticketDetailContentSource, /<Progress[\s\S]*showInfo=\{false\}/);
  assert.doesNotMatch(ticketDetailContentSource, /className=\{styles\.ticketDetailMilestoneProgressFill\}\s+style=\{\{ width: `\$\{panel\.linkedMilestone\.progressPercent\}%` \}\}/);
});
