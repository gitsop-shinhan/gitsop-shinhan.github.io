import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const browserScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/index.tsx'),
  'utf8',
);

const detailContentSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-detail-screen/MilestoneDetailContent.tsx'),
  'utf8',
);

const browserActionsSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/actions.ts'),
  'utf8',
);

test('milestone drawer passes quick ticket update handlers to milestone detail content', () => {
  assert.match(browserScreenSource, /onQuickUpdateTicket\?:\s*\(/);
  assert.match(browserScreenSource, /ticketQuickEdit=\{/);
  assert.match(browserScreenSource, /onChangePriority:\s*\(ticketId,\s*nextPriority\)\s*=>/);
  assert.match(browserScreenSource, /onChangeProgressStatus:\s*\(ticketId,\s*nextProgressStatus\)\s*=>/);
  assert.match(browserScreenSource, /onQuickUpdateTicket=\{handleQuickUpdateMilestoneDetailTicket\}/);
});

test('milestone detail content supports quick edit controls for priority and progress status', () => {
  assert.match(detailContentSource, /ticketQuickEdit\?:\s*\{/);
  assert.match(detailContentSource, /ticketQuickEdit\s*\?/);
  assert.match(detailContentSource, /ticketQuickEdit\.onChangePriority\(/);
  assert.match(detailContentSource, /ticketQuickEdit\.onChangeProgressStatus\(row\.ticketId,\s*String\(key\)\)/);
  assert.match(detailContentSource, /className=\{classNames\.ticketTagTrigger\}/);
  assert.match(detailContentSource, /<CommonStatusTag[\s\S]*bordered=\{false\}/);
  assert.match(detailContentSource, /<ShiTagBasicStatus[\s\S]*tone='darkneutral'/);
});

test('milestone browser actions expose quick update action for milestone ticket rows', () => {
  assert.match(browserActionsSource, /onQuickUpdateMilestoneDetailTicket:\s*\(/);
});

test('milestone drawer ticket rows wire into the ticket detail drawer selection flow', () => {
  assert.match(browserScreenSource, /onOpenTicket:\s*\(ticketId: string\) => void;/);
  assert.match(browserScreenSource, /onOpenTicket=\{onOpenTicket\}/);
  assert.match(browserScreenSource, /onOpenTicket=\{handleSelectTicket\}/);
});
