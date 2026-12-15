import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/projects/project-kanban-screen/project-kanban-screen.module.css'),
  'utf8',
);

test('project kanban dropdowns use shared open/close suffix arrow design', () => {
  assert.match(tsx, /import\s+\{\s*DownOutlined,\s*UpOutlined\s*\}\s+from\s+'@\/components\/common\/icons';/);
  assert.match(tsx, /const \[isProjectSelectDropdownOpen, setIsProjectSelectDropdownOpen\] = useState\(false\);/);
  assert.match(tsx, /const \[isFilterSelectDropdownOpen, setIsFilterSelectDropdownOpen\] = useState\(false\);/);
  assert.match(tsx, /suffixIcon=\{projectSelectSuffixIcon\}/);
  assert.match(tsx, /onOpenChange=\{setIsProjectSelectDropdownOpen\}/);
  assert.match(tsx, /suffixIcon=\{filterSelectSuffixIcon\}/);
  assert.match(tsx, /onOpenChange=\{setIsFilterSelectDropdownOpen\}/);
  assert.match(
    tsx,
    /isProjectSelectDropdownOpen[\s\S]*<UpOutlined className=\{styles\.selectIcon\} \/>[\s\S]*<DownOutlined className=\{styles\.selectIcon\} \/>/,
  );
  assert.match(
    tsx,
    /isFilterSelectDropdownOpen[\s\S]*<UpOutlined className=\{styles\.selectIcon\} \/>[\s\S]*<DownOutlined className=\{styles\.selectIcon\} \/>/,
  );
  assert.match(css, /\.selectIcon\s*\{[\s\S]*font-size:\s*16px;/);
});
