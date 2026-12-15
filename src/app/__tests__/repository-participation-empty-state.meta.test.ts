import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const sourcePath = path.join(
  process.cwd(),
  'src/app/og/[organizationCode]/groups/_components/RepositoryParticipationEmptyState.tsx',
);

test('RepositoryParticipationEmptyState uses the shared repository empty illustration', () => {
  const source = fs.readFileSync(sourcePath, 'utf8');

  assert.match(
    source,
    /import \{ Button, Empty, Flex, Typography \} from 'antd';/,
  );
  assert.match(
    source,
    /import RepositoryEmptyStateImage from '@\/components\/common\/repository-empty-state-image';/,
  );
  assert.match(
    source,
    /<Empty[\s\S]*?image=\{\(\s*<RepositoryEmptyStateImage \/>\s*\)\}/,
  );
});
