import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const projectKanbanConstants = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/kanban/_components/project-kanban.constants.ts',
  ),
  'utf8',
);

const sharedKanbanConstants = readFileSync(
  join(process.cwd(), 'src/lib/constants/kanban.ts'),
  'utf8',
);

const projectKanbanFixture = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/fixture.ts'),
  'utf8',
);

const projectKanbanScenarios = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/projectKanban.scenarios.ts'),
  'utf8',
);

const projectKanbanStories = readFileSync(
  join(process.cwd(), 'src/stories/projects/ProjectKanbanScreen.stories.tsx'),
  'utf8',
);

const koMessages = readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8');
const enMessages = readFileSync(join(process.cwd(), 'messages/en.json'), 'utf8');

test('project kanban board add limit is locked to seven with dedicated story coverage', () => {
  assert.match(sharedKanbanConstants, /MAX_KANBAN_BOARD_COUNT = 7;/);
  assert.match(projectKanbanConstants, /MAX_KANBAN_COLUMN_COUNT = MAX_KANBAN_BOARD_COUNT;/);

  assert.match(
    projectKanbanFixture,
    /boardLimitMessage: '보드는 최대 7개까지 생성할 수 있습니다\. 추가하려면 기존 보드를 삭제해 주세요\.',/,
  );

  assert.match(
    koMessages,
    /"boardLimitMessage": "보드는 최대 7개까지 생성할 수 있습니다\. 추가하려면 기존 보드를 삭제해 주세요\."/,
  );

  assert.match(
    enMessages,
    /"boardLimitMessage": "You can create up to 7 boards\. Delete an existing board to add another one\."/,
  );

  assert.match(projectKanbanScenarios, /limitReached:/);
  assert.match(projectKanbanScenarios, /canAddBoard: false,/);
  assert.match(projectKanbanStories, /export const LimitReached: Story = \{/);
  assert.match(projectKanbanStories, /projectKanbanScenarios\.limitReached/);
});
