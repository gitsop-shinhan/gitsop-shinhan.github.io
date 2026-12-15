import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const centeredSpinSource = readFileSync(
  join(process.cwd(), 'src/components/common/centered-spin/index.tsx'),
  'utf8',
);

const routeFiles = [
  'src/app/og/[organizationCode]/projects/milestones/_components/ProjectMilestoneBrowserPageContent.tsx',
  'src/app/og/[organizationCode]/projects/milestones/new/_components/ProjectMilestoneCreatePageContent.tsx',
  'src/app/og/[organizationCode]/projects/milestones/[milestoneId]/_components/ProjectMilestoneDetailPageContent.tsx',
  'src/app/og/[organizationCode]/projects/milestones/[milestoneId]/edit/_components/ProjectMilestoneEditPageContent.tsx',
  'src/app/og/[organizationCode]/projects/milestones/tickets/[ticketId]/_components/ProjectMilestoneTicketDetailPageContent.tsx',
  'src/app/og/[organizationCode]/projects/milestones/tickets/[ticketId]/edit/_components/ProjectMilestoneTicketEditPageContent.tsx',
];

test('centered spin uses AntD layout primitives for milestone route loading states', () => {
  assert.match(centeredSpinSource, /import \{\s*Flex,\s*Spin\s*\} from 'antd';/);
  assert.match(centeredSpinSource, /<Flex[\s\S]*align='center'[\s\S]*justify='center'/);
  assert.match(centeredSpinSource, /<Spin size='large' \/>/);
});

for (const routeFile of routeFiles) {
  test(`${routeFile} uses CenteredSpin instead of inline loading styles`, () => {
    const source = readFileSync(join(process.cwd(), routeFile), 'utf8');

    assert.match(source, /import CenteredSpin from '@\/components\/common\/centered-spin';/);
    assert.match(source, /return <CenteredSpin \/>;/);
    assert.doesNotMatch(source, /minHeight: 320, display: 'grid', placeItems: 'center'/);
  });
}
