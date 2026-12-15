import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const groupItemSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupListItem.tsx'),
  'utf8',
);

const repositoryItemSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/RepositoryListItem.tsx'),
  'utf8',
);

test('group and repository favorite rows derive filled-star color from antd tokens', () => {
  assert.match(groupItemSource, /import\s+\{\s*Button,\s*Flex,\s*Typography,\s*Spin,\s*theme\s*\}\s+from 'antd';/);
  assert.match(groupItemSource, /import\s+ShiListElementStar\s+from\s+'@\/components\/common\/shi-list-element-star';/);
  assert.match(groupItemSource, /const\s+\{\s*token\s*\}\s*=\s*theme\.useToken\(\);/);
  assert.match(groupItemSource, /<Button[\s\S]*size="middle"/s);
  assert.match(groupItemSource, /<ShiListElementStar[\s\S]*activeColor=\{token\.colorPrimary\}/s);

  assert.match(repositoryItemSource, /import\s+\{\s*Button,\s*Flex,\s*Typography,\s*theme\s*\}\s+from 'antd';/);
  assert.match(repositoryItemSource, /import\s+ShiListElementStar\s+from\s+'@\/components\/common\/shi-list-element-star';/);
  assert.match(repositoryItemSource, /const\s+\{\s*token\s*\}\s*=\s*theme\.useToken\(\);/);
  assert.match(repositoryItemSource, /<Button[\s\S]*size="middle"/s);
  assert.match(repositoryItemSource, /<ShiListElementStar[\s\S]*activeColor=\{token\.colorPrimary\}/s);
});
