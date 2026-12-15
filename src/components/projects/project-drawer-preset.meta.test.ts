import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const projectKanbanTaskDrawers = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/projects/kanban/_components/ProjectKanbanTaskDrawers.tsx'),
  'utf8',
);

const kanbanTaskDetailDrawer = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/components/detail/TaskDetailDrawer.tsx'),
  'utf8',
);

const milestoneBrowser = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/index.tsx'),
  'utf8',
);

const milestoneTicketDetailDrawer = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/TicketDetailDrawer.tsx'),
  'utf8',
);

const taskCreateStory = readFileSync(
  join(process.cwd(), 'src/stories/projects/ProjectTaskCreateScreen.stories.tsx'),
  'utf8',
);

test('project drawers use the shared 1172px project side panel preset', () => {
  const sharedImport = /from ['"]@\/lib\/constants\/drawer['"]/;
  const sharedPreset = /projectSidePanelDrawerSize/;

  assert.match(projectKanbanTaskDrawers, sharedImport);
  assert.match(projectKanbanTaskDrawers, sharedPreset);
  assert.doesNotMatch(projectKanbanTaskDrawers, /min\(1180px, calc\(100vw - 32px\)\)/);

  assert.match(kanbanTaskDetailDrawer, sharedImport);
  assert.match(kanbanTaskDetailDrawer, sharedPreset);
  assert.doesNotMatch(kanbanTaskDetailDrawer, /min\(1520px, calc\(100vw - 16px\)\)/);

  assert.match(milestoneBrowser, sharedImport);
  assert.match(milestoneBrowser, sharedPreset);
  assert.doesNotMatch(milestoneBrowser, /milestoneBrowserDetailDrawerWidth/);

  assert.match(milestoneTicketDetailDrawer, sharedImport);
  assert.match(milestoneTicketDetailDrawer, sharedPreset);
  assert.doesNotMatch(milestoneTicketDetailDrawer, /milestoneBrowserDetailDrawerWidth/);

  assert.match(taskCreateStory, sharedImport);
  assert.match(taskCreateStory, sharedPreset);
  assert.doesNotMatch(taskCreateStory, /min\(1180px, calc\(100vw - 32px\)\)/);
});
