import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pmsApiSource = readFileSync(
  join(process.cwd(), 'src/services/pms-api.ts'),
  'utf8',
);
const kanbanActionsSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/projects/kanban/_actions/project-kanban-column.actions.ts'),
  'utf8',
);
const pmsSdkProjectsSource = readFileSync(
  join(process.cwd(), 'lib/pms-sdk/src/endpoints/projects.ts'),
  'utf8',
);
const pmsSdkProjectSource = readFileSync(
  join(process.cwd(), 'lib/pms-sdk/src/endpoints/project.ts'),
  'utf8',
);
const pmsSdkTemplatesSource = readFileSync(
  join(process.cwd(), 'lib/pms-sdk/src/endpoints/templates.ts'),
  'utf8',
);
const pmsSdkTypesProjectsSource = readFileSync(
  join(process.cwd(), 'lib/pms-sdk/src/types/projects.ts'),
  'utf8',
);
const pmsSdkTypesProjectSource = readFileSync(
  join(process.cwd(), 'lib/pms-sdk/src/types/project.ts'),
  'utf8',
);
const pmsSdkTypesTemplatesSource = readFileSync(
  join(process.cwd(), 'lib/pms-sdk/src/types/templates.ts'),
  'utf8',
);

const functionRenames = [
  ['getProjectMy', 'getMyProjectSummary'],
  ['getProjects', 'listProjects'],
  ['postProjectsPmsIdCancel', 'cancelProjectRequest'],
  ['getProjectsPmsId', 'getProject'],
  ['postProjectsPmsIdMembers', 'addProjectMembers'],
  ['getProjectsPmsIdMembers', 'listProjectMembers'],
  ['deleteProjectsPmsIdMembersUserId', 'removeProjectMember'],
  ['postProjectsPmsIdColumns', 'createProjectColumn'],
  ['getProjectsPmsIdColumns', 'listProjectColumns'],
  ['updateProjectsPmsIdColumnsColumnId', 'updateProjectColumn'],
  ['deleteProjectsPmsIdColumnsColumnId', 'deleteProjectColumn'],
  ['updateProjectsPmsIdColumnsReorder', 'reorderProjectColumns'],
  ['postProjectsPmsIdMilestones', 'createProjectMilestone'],
  ['getProjectsPmsIdMilestones', 'listProjectMilestones'],
  ['getProjectsPmsIdMilestonesMilestoneId', 'getProjectMilestone'],
  ['deleteProjectsPmsIdMilestonesMilestoneId', 'deleteProjectMilestone'],
  ['getProjectsPmsIdTasks', 'listProjectTasks'],
  ['getProjectsPmsIdTasksMy', 'listMyProjectTasks'],
  ['getProjectsPmsIdTasksTaskId', 'getProjectTask'],
  ['deleteProjectsPmsIdTasksTaskId', 'deleteProjectTask'],
  ['getProjectsTasksTaskId', 'getTask'],
  ['postProjectsPmsIdTasksTaskIdMove', 'moveProjectTask'],
  ['getTemplates', 'listTemplates'],
  ['getTemplatesTemplateId', 'getTemplate'],
];

const typeStemRenames = [
  ['GetProjectMy', 'GetMyProjectSummary'],
  ['GetProjects', 'ListProjects'],
  ['PostProjectsPmsIdCancel', 'CancelProjectRequest'],
  ['GetProjectsPmsId', 'GetProject'],
  ['PostProjectsPmsIdMembers', 'AddProjectMembers'],
  ['GetProjectsPmsIdMembers', 'ListProjectMembers'],
  ['DeleteProjectsPmsIdMembersUserId', 'RemoveProjectMember'],
  ['PostProjectsPmsIdColumns', 'CreateProjectColumn'],
  ['GetProjectsPmsIdColumns', 'ListProjectColumns'],
  ['UpdateProjectsPmsIdColumnsColumnId', 'UpdateProjectColumn'],
  ['DeleteProjectsPmsIdColumnsColumnId', 'DeleteProjectColumn'],
  ['UpdateProjectsPmsIdColumnsReorder', 'ReorderProjectColumns'],
  ['PostProjectsPmsIdMilestones', 'CreateProjectMilestone'],
  ['GetProjectsPmsIdMilestones', 'ListProjectMilestones'],
  ['GetProjectsPmsIdMilestonesMilestoneId', 'GetProjectMilestone'],
  ['DeleteProjectsPmsIdMilestonesMilestoneId', 'DeleteProjectMilestone'],
  ['GetProjectsPmsIdTasks', 'ListProjectTasks'],
  ['GetProjectsPmsIdTasksMy', 'ListMyProjectTasks'],
  ['GetProjectsPmsIdTasksTaskId', 'GetProjectTask'],
  ['DeleteProjectsPmsIdTasksTaskId', 'DeleteProjectTask'],
  ['GetProjectsTasksTaskId', 'GetTask'],
  ['PostProjectsPmsIdTasksTaskIdMove', 'MoveProjectTask'],
  ['GetTemplates', 'ListTemplates'],
  ['GetTemplatesTemplateId', 'GetTemplate'],
];

test('pms consumers use semantic sdk names', () => {
  for (const [oldName, newName] of functionRenames) {
    const matcher = new RegExp(`\\b${newName}\\b`);
    const oldMatcher = new RegExp(`\\b${oldName}\\b`);
    if (pmsApiSource.includes(newName) || kanbanActionsSource.includes(newName)) {
      assert.match(pmsApiSource + kanbanActionsSource, matcher);
    }
    assert.doesNotMatch(pmsApiSource + kanbanActionsSource, oldMatcher);
  }
});

test('pms sdk endpoint modules export semantic function names', () => {
  const endpointSource = [pmsSdkProjectSource, pmsSdkProjectsSource, pmsSdkTemplatesSource].join('\n');
  for (const [oldName, newName] of functionRenames) {
    assert.match(endpointSource, new RegExp(`export async function\\s+${newName}\\b`));
    assert.doesNotMatch(endpointSource, new RegExp(`export async function\\s+${oldName}\\b`));
  }
});

test('pms sdk companion types use semantic stems for kept functions', () => {
  const typesSource = [pmsSdkTypesProjectSource, pmsSdkTypesProjectsSource, pmsSdkTypesTemplatesSource].join('\n');
  for (const [oldStem, newStem] of typeStemRenames) {
    assert.match(typesSource, new RegExp(`export type\\s+${newStem}Request\\b`));
    assert.doesNotMatch(typesSource, new RegExp(`export type\\s+${oldStem}Request\\b`));
  }
});
