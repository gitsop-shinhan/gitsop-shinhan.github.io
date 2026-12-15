import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const globalsCssSource = readFileSync(
  join(process.cwd(), 'src/app/globals.css'),
  'utf8',
);

const dashboardPageCssSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.module.css'),
  'utf8',
);

const deploymentsPageCssSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/deployments/_components/OrganizationDeploymentsPageContent.module.css'),
  'utf8',
);

const repoLayoutCssSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.module.css'),
  'utf8',
);

const securitiesPageCssSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/securities/[scanType]/page.module.css'),
  'utf8',
);

const dashboardFeedCssSource = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-feed-screen/dashboard-activity-feed-screen.module.css'),
  'utf8',
);

const organizationMrCssSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/organization-merge-requests-screen/index.module.css'),
  'utf8',
);

const projectKanbanCssSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/project-kanban-screen.module.css'),
  'utf8',
);

const projectTaskListCssSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-task-list-screen/project-task-list-screen.module.css'),
  'utf8',
);

test('applies horizontal padding to the 1604 fixed-width content shell', () => {
  assert.match(
    globalsCssSource,
    /\.content-1604-fixed\s*\{[\s\S]*padding-left:\s*16px;[\s\S]*padding-right:\s*16px;/,
  );
});

test('keeps 1604 wrapper classes from overriding horizontal padding', () => {
  assert.doesNotMatch(dashboardPageCssSource, /\.container\s*\{[^}]*padding:\s*32px 0;/);
  assert.doesNotMatch(deploymentsPageCssSource, /\.page\s*\{[^}]*padding:\s*32px 0;/);
  assert.doesNotMatch(repoLayoutCssSource, /\.pageContainer\s*\{[^}]*padding:\s*32px 0 0;/);
  assert.doesNotMatch(securitiesPageCssSource, /\.container\s*\{[^}]*padding:\s*24px 0;/);
  assert.doesNotMatch(dashboardFeedCssSource, /\.screen\s*\{[^}]*padding:\s*32px 0 48px;/);
  assert.doesNotMatch(organizationMrCssSource, /\.container\s*\{[^}]*padding:\s*24px 0;/);
  assert.doesNotMatch(projectKanbanCssSource, /\.content\s*\{[^}]*padding:\s*24px 0 40px;/);
  assert.doesNotMatch(projectKanbanCssSource, /\.content\s*\{[^}]*padding-left:\s*\d+px;/);
  assert.doesNotMatch(projectKanbanCssSource, /\.content\s*\{[^}]*padding-right:\s*\d+px;/);
  assert.doesNotMatch(projectTaskListCssSource, /\.screen\s*\{[^}]*padding:\s*32px 0 24px;/);
  assert.doesNotMatch(projectTaskListCssSource, /\.screen\s*\{[^}]*padding:\s*24px 0;/);
  assert.doesNotMatch(projectTaskListCssSource, /\.screen\s*\{[^}]*padding:\s*20px 0 24px;/);
});
