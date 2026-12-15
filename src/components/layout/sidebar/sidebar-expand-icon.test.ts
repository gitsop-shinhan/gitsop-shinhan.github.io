import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const sidebarSource = readFileSync(
  join(
    process.cwd(),
    'src/components/layout/sidebar/index.tsx',
  ),
  'utf8',
);

test('uses explicit UpOutlined and DownOutlined icons only when sidebar is expanded', () => {
  assert.match(sidebarSource, /import\s+\{\s*AppIcon,\s*DownOutlined,\s*UpOutlined,\s*type AppIconName\s*\}\s+from '@\/components\/common\/icons';/);
  assert.match(sidebarSource, /expandIcon=\{collapsed\s*\?\s*undefined\s*:\s*\(\{ isOpen \}\) => \(\s*isOpen\s*\?\s*<UpOutlined className=\{styles\.submenuExpandIcon\} \/>\s*:\s*<DownOutlined className=\{styles\.submenuExpandIcon\} \/>\s*\)\}/s);
});
