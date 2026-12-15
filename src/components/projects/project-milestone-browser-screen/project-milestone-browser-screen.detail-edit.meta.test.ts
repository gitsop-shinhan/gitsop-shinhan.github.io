import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/actions.ts',
  ),
  'utf8',
);

const screenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/index.tsx',
  ),
  'utf8',
);

const pageActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_actions/project-milestone-browser.actions.ts',
  ),
  'utf8',
);

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_components/ProjectMilestoneBrowserPageContent.tsx',
  ),
  'utf8',
);

const cssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('milestone detail drawer supports in-panel edit flow without navigation to edit page', () => {
  assert.match(actionsSource, /onSubmitMilestonePanelEdit:\s*\(\s*milestoneId: string,\s*values: ProjectMilestoneFormValues,\s*\)/);
  assert.match(actionsSource, /onSubmitMilestonePanelEdit:\s*async \(\) => \{\},/);
  assert.match(actionsSource, /onSubmitTicketPanelEdit:\s*\(\s*ticketId: string,\s*values: ProjectMilestoneTicketFormValues,\s*\)/);
  assert.match(actionsSource, /onSubmitTicketPanelEdit:\s*async \(\) => \{\},/);

  assert.match(screenSource, /const \[editingMilestoneId, setEditingMilestoneId\] = useState<string \| undefined>\(undefined\);/);
  assert.match(screenSource, /const handleSubmitMilestoneEdit = useCallback\(async \(values: ProjectMilestoneFormValues\) => \{/);
  assert.match(screenSource, /actions\.onSubmitMilestonePanelEdit\(data\.detailPanel\.milestoneId, values\)/);
  assert.match(screenSource, /isEditing=\{editingMilestoneId === data\.detailPanel\.milestoneId\}/);
  assert.match(screenSource, /onDirtyChange=\{setIsMilestoneEditDirty\}/);
  assert.match(screenSource, /<BasicModal[\s\S]*?open=\{isMilestoneLeaveConfirmOpen\}/);

  assert.match(pageActionsSource, /onEditMilestone:\s*async \(milestoneId\) => \{\s*setSelectedMilestoneId\(milestoneId\);/);
  assert.doesNotMatch(
    pageActionsSource,
    /onEditMilestone:[\s\S]*?navigate\(`\/og\/\$\{organizationCode\}\/projects\/milestones\/\$\{encodeURIComponent\(milestoneId\)\}\/edit/,
  );
  assert.match(pageActionsSource, /onSubmitMilestonePanelEdit:\s*async \(milestoneId, values: ProjectMilestoneFormValues\) => \{/);
  assert.match(pageActionsSource, /milestoneId:\s*null,/);
  assert.match(pageActionsSource, /onEditTicket:\s*async \(ticketId\) => \{\s*setSelectedTicketId\(ticketId\);/);
  assert.match(pageActionsSource, /onSubmitTicketPanelEdit:\s*async \(ticketId, values: ProjectMilestoneTicketFormValues\) => \{/);

  assert.match(pageContentSource, /const detailPanel = useMemo\([\s\S]*?editForm:\s*\{/);
  assert.match(pageContentSource, /const ticketDetailPanel = useMemo\([\s\S]*?editForm:\s*\{/);
  assert.match(pageContentSource, /queryKey:\s*\[[\s\S]*?projectResourceQuery\.dataUpdatedAt,[\s\S]*?selectedTicketTask\?\.updatedAt,[\s\S]*?\]/);

  assert.match(cssSource, /\.detailDrawerEditForm\s*\{/);
  assert.match(cssSource, /\.detailDrawerDateGrid\s*\{/);
  assert.match(cssSource, /\.detailDrawerEditActions\s*\{/);
  assert.match(cssSource, /\.ticketDetailEditForm\s*\{/);
  assert.match(cssSource, /\.ticketDetailEditActions\s*\{/);
});
