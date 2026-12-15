import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-task-list-screen/index.tsx',
  ),
  'utf8',
);

test('task list inline tag editor uses antd menu API instead of popupRender', () => {
  assert.match(
    screenSource,
    /<Dropdown[\s\S]*menu=\{\{/,
  );
  assert.match(
    screenSource,
    /selectedKeys:\s*\[value\]/,
  );
  assert.doesNotMatch(screenSource, /popupRender=/);
  assert.doesNotMatch(screenSource, /dropdownRender=/);
});
