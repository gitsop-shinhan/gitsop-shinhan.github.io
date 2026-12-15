import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const milestoneTicketDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/tickets/[ticketId]/_components/ProjectMilestoneTicketDetailPageContent.tsx',
  ),
  'utf8',
);

const milestoneBrowserActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_actions/project-milestone-browser.actions.ts',
  ),
  'utf8',
);

const kanbanTaskActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/kanban/_actions/project-kanban-task.actions.ts',
  ),
  'utf8',
);

test('standalone milestone ticket detail page wires ticket comment submit action', () => {
  assert.match(
    milestoneTicketDetailPageSource,
    /onAddComment:\s*async \(payload\)\s*=>\s*\{/,
  );
  assert.match(
    milestoneTicketDetailPageSource,
    /postPmsTicketComment\(\{\s*taskId:\s*routeContext\.taskId,\s*message:\s*payload\.text,\s*\}\);/,
  );
  assert.match(
    milestoneTicketDetailPageSource,
    /queryClient\.invalidateQueries\(\{\s*queryKey:\s*\['pms-milestone-ticket-detail'\]\s*\}\)/,
  );
});

test('milestone browser panel actions submit ticket comments and refresh ticket detail query', () => {
  assert.match(
    milestoneBrowserActionsSource,
    /onAddTicketPanelComment:\s*async \(ticketId, payload\)\s*=>\s*\{/,
  );
  assert.match(
    milestoneBrowserActionsSource,
    /postPmsTicketComment\(\{\s*taskId:\s*numericTicketId,\s*message:\s*payload\.text,\s*\}\);/,
  );
  assert.match(
    milestoneBrowserActionsSource,
    /queryClient\.invalidateQueries\(\{\s*queryKey:\s*\['pms-milestones', 'ticket-detail', selectedProjectNumericId\]\s*\}\)/,
  );
});

test('kanban ticket panel actions submit comments and refresh per-ticket activity cache', () => {
  assert.match(
    kanbanTaskActionsSource,
    /onAddTicketPanelComment:\s*async \(ticketId, payload\)\s*=>\s*\{/,
  );
  assert.match(
    kanbanTaskActionsSource,
    /postPmsTicketComment\(\{\s*taskId:\s*numericTicketId,\s*message:\s*payload\.text,\s*\}\);/,
  );
  assert.match(
    kanbanTaskActionsSource,
    /queryClient\.invalidateQueries\(\{\s*queryKey:\s*\['pms-project-ticket-activity', numericTicketId\]\s*\}\)/,
  );
});
