import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/index.tsx'),
  'utf8',
);

test('timeline icons rely on CSS classes instead of inline color styles', () => {
  assert.doesNotMatch(tsx, /const milestoneIconStyle =/);
  assert.doesNotMatch(tsx, /const sidebarTicketIconStyle =/);
  assert.doesNotMatch(tsx, /const timelineTicketIconStyle =/);
  assert.doesNotMatch(tsx, /const timelineSummaryIconStyle =/);
  assert.doesNotMatch(tsx, /style=\{milestoneIconStyle\}/);
  assert.doesNotMatch(tsx, /style=\{sidebarTicketIconStyle\}/);
  assert.doesNotMatch(tsx, /style=\{timelineTicketIconStyle\}/);
  assert.doesNotMatch(tsx, /style=\{timelineSummaryIconStyle\}/);
});
