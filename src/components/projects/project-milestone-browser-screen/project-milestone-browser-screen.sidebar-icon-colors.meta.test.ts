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

test('timeline sidebar and bar icon colors use selectors specific enough to override Ant icon inheritance', () => {
  assert.match(
    css,
    /\.timelineSidebarIcon\.timelineSidebarMilestoneIcon\s*\{[\s\S]*?color:\s*var\(--milestone-primary-icon\);/,
  );
  assert.match(
    css,
    /\.timelineSidebarIcon\.timelineSidebarTicketIcon\s*\{[\s\S]*?color:\s*var\(--milestone-sidebar-ticket-icon\);/,
  );
  assert.match(
    css,
    /\.timelineSidebarIcon\.timelineSidebarSummaryIcon\s*\{[\s\S]*?color:\s*var\(--milestone-ticket-blue\);/,
  );
  assert.match(
    css,
    /\.timelineInlineStatusIcon\.timelineInlineStatusIconTicket\s*\{[\s\S]*?color:\s*var\(--milestone-ticket-purple\);/,
  );
  assert.match(
    css,
    /\.timelineInlineStatusIcon\.timelineInlineStatusIconSummary\s*\{[\s\S]*?color:\s*var\(--milestone-ticket-blue\);/,
  );
  assert.match(
    css,
    /\.timelineMilestoneBarIdentity\s+\.timelineMilestoneBarIcon\s*\{[\s\S]*?color:\s*var\(--milestone-primary-icon\);/,
  );
});
