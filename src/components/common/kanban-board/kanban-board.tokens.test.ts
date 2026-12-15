import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/kanban-board/index.tsx'),
  'utf8',
);

const stylesheet = readFileSync(
  join(process.cwd(), 'src/components/common/kanban-board/kanban-board.module.css'),
  'utf8',
);

test('kanban board exposes a dedicated card background token from colorBgCard', () => {
  assert.match(
    source,
    /\['--kanban-card-bg' as string\]:[\s\S]*colorBgCard \?\? token\.colorBgContainer,/,
  );
});

test('kanban board exposes marginMD as the title-to-card spacing token', () => {
  assert.match(
    source,
    /\['--kanban-margin-md' as string\]:[\s\S]*token\.marginMD[\s\S]*px/,
  );
});

test('kanban board cards render with the dedicated card background token', () => {
  assert.match(
    stylesheet,
    /\.card \{[\s\S]*background: var\(--kanban-card-bg\);/,
  );
});

test('kanban board uses a 20px header-to-card gap instead of body top padding for the first card gap', () => {
  assert.match(
    stylesheet,
    /\.columnHeader \{[\s\S]*padding: 20px 24px 0;/,
  );
  assert.match(
    stylesheet,
    /\.columnHeaderTop \{[\s\S]*margin-bottom: 20px;/,
  );
  assert.match(
    stylesheet,
    /\.columnBody \{[\s\S]*padding: 0 16px 24px;/,
  );
});

test('kanban board fluid lane expands to fill compact preview containers', () => {
  assert.match(
    stylesheet,
    /\.boardAreaCompact \{[\s\S]*display: flex;[\s\S]*flex-direction: column;[\s\S]*flex: 1 1 auto;/,
  );
  assert.match(
    stylesheet,
    /\.boardLaneRowFluid \{[\s\S]*flex: 1 1 auto;[\s\S]*min-width: 100%;[\s\S]*align-items: stretch;/,
  );
  assert.match(
    stylesheet,
    /\.columnFluid \{[\s\S]*flex: 1 1 0;[\s\S]*height: 100%;/,
  );
});

test('kanban assignee avatars overlap from the second item onward', () => {
  assert.match(
    stylesheet,
    /\.assigneeAvatars > :global\(\.ant-avatar\) \+ :global\(\.ant-avatar\),[\s\S]*\.assigneeAvatars > :global\(\.ant-avatar\) \+ \.assigneeExtra \{[\s\S]*margin-left: -8px;/,
  );
});
