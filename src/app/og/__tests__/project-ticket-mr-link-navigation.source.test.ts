import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const milestonePageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_components/ProjectMilestoneBrowserPageContent.tsx',
  ),
  'utf8',
);

const kanbanPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/kanban/_components/ProjectKanbanPageContent.tsx',
  ),
  'utf8',
);

const milestoneScreenActionsSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/actions.ts'),
  'utf8',
);

const kanbanScreenActionsSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/actions.ts'),
  'utf8',
);

const milestoneScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/index.tsx'),
  'utf8',
);

const milestoneDrawerSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/TicketDetailDrawer.tsx'),
  'utf8',
);

const kanbanScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/index.tsx'),
  'utf8',
);

const kanbanDrawerSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/components/detail/TaskDetailDrawer.tsx'),
  'utf8',
);

const ticketPanelSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-ticket-detail-panel/index.tsx'),
  'utf8',
);

test('milestone and kanban page contents wire MR tag clicks through explicit ticket-detail handlers', () => {
  assert.match(
    milestonePageSource,
    /onOpenTicketPanelMergeRequest:\s*async\s*\(mergeRequestId\)\s*=>\s*\{/,
  );
  assert.match(
    kanbanPageSource,
    /onOpenTicketPanelMergeRequest:\s*async\s*\(mergeRequestId\)\s*=>\s*\{/,
  );
  assert.match(
    milestonePageSource,
    /getGitMergeRequestsRequestId\(getApiClient\(\),\s*\{/,
  );
  assert.match(
    kanbanPageSource,
    /getGitMergeRequestsRequestId\(getApiClient\(\),\s*\{/,
  );
  assert.match(
    milestonePageSource,
    /router\.push\(`\$\{basePath\}\/merge-requests\/\$\{encodeURIComponent\(String\(resolvedRequestId\)\)\}\?\$\{query\.toString\(\)\}`\);/,
  );
  assert.match(
    kanbanPageSource,
    /router\.push\(`\$\{basePath\}\/merge-requests\/\$\{encodeURIComponent\(String\(resolvedRequestId\)\)\}\?\$\{query\.toString\(\)\}`\);/,
  );
});

test('screen action interfaces expose ticket detail MR open handlers', () => {
  assert.match(
    milestoneScreenActionsSource,
    /onOpenTicketPanelMergeRequest\?:\s*\(mergeRequestId:\s*string\)\s*=>\s*Promise<void>\s*\|\s*void;/,
  );
  assert.match(
    kanbanScreenActionsSource,
    /onOpenTicketPanelMergeRequest\?:\s*\(mergeRequestId:\s*string\)\s*=>\s*Promise<void>\s*\|\s*void;/,
  );
});

test('milestone and kanban drawers pass MR open handlers down to ticket detail content', () => {
  assert.match(
    milestoneScreenSource,
    /onOpenMergeRequest=\{actions\.onOpenTicketPanelMergeRequest[\s\S]*?\(mergeRequestId\)/,
  );
  assert.match(
    milestoneDrawerSource,
    /onOpenMergeRequest=\{onOpenMergeRequest\}/,
  );
  assert.match(
    kanbanScreenSource,
    /onOpenMergeRequest=\{actions\.onOpenTicketPanelMergeRequest[\s\S]*?\(mergeRequestId\)/,
  );
  assert.match(
    kanbanDrawerSource,
    /onOpenMergeRequest=\{onOpenMergeRequest\}/,
  );
  assert.match(
    ticketPanelSource,
    /onOpenMergeRequest=\{onOpenMergeRequest\}/,
  );
});
