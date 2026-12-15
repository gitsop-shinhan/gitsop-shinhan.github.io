import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupsPageContent.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupsPageContent.module.css'),
  'utf8',
);

test('groups page tabs hide the nav divider but keep the ink bar', () => {
  assert.match(tsx, /<Tabs[\s\S]*className=\{styles\.tabs\}/);
  assert.match(css, /\.tabs\s*:global\(\.ant-tabs-nav\)\s*\{[\s\S]*margin:\s*0\s*!important;/);
  assert.match(css, /\.tabs\s*:global\(\.ant-tabs-nav::before\)\s*\{[\s\S]*display:\s*none\s*!important;/);
  assert.doesNotMatch(css, /\.tabs\s*:global\(\.ant-tabs-ink-bar\)\s*\{/);
});

test('groups page sort select swaps shared arrow icons on open state', () => {
  assert.match(tsx, /import\s+\{\s*PlusOutlined,\s*SearchOutlined,\s*DownOutlined,\s*UpOutlined\s*\}\s+from '@\/components\/common\/icons';/);
  assert.match(tsx, /import \{ useThemeOverride \} from '@\/lib\/providers\/theme-override-provider';/);
  assert.match(tsx, /import lightFigmaTokens from '@\/lib\/theme\/figmaTokens\.json';/);
  assert.match(tsx, /import darkFigmaTokens from '@\/lib\/theme\/figmaTokens\.dark\.json';/);
  assert.match(tsx, /const \{ token \} = theme\.useToken\(\);/);
  assert.match(tsx, /const \{ resolvedThemeMode \} = useThemeOverride\(\);/);
  assert.match(tsx, /const sortSelectIconColor = buttonComponentTokens\.defaultColor \?\? token\.colorText;/);
  assert.match(tsx, /const \[isSortDropdownOpen, setIsSortDropdownOpen\] = useState\(false\);/);
  assert.match(tsx, /<Select[\s\S]*id="groups-sort-select"/);
  assert.match(tsx, /onOpenChange=\{setIsSortDropdownOpen\}/);
  assert.match(
    tsx,
    /suffixIcon=\{isSortDropdownOpen[\s\S]*<UpOutlined style=\{\{ fontSize: 16, color: sortSelectIconColor \}\} \/>[\s\S]*<DownOutlined style=\{\{ fontSize: 16, color: sortSelectIconColor \}\} \/>[\s\S]*\}/,
  );
});
