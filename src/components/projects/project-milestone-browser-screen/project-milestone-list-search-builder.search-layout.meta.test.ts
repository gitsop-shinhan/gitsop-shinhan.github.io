import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-list-search-builder.tsx',
  ),
  'utf8',
);

test('milestone list search uses pure antd input composition without module css', () => {
  assert.match(source, /import\s*\{\s*Dropdown,\s*Input,\s*Space,\s*Tag,\s*Typography\s*\}\s*from\s*'antd'/);
  assert.match(source, /<Dropdown/);
  assert.match(source, /<Input/);
  assert.match(source, /prefix=\{inputPrefix\}/);
  assert.match(source, /suffix=\{\(/);
  assert.doesNotMatch(source, /project-milestone-list-search-builder\.module\.css/);
});
