import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const criteriaBuilderSource = readFileSync(
  join(process.cwd(), 'src/components/common/criteria-search-builder/index.tsx'),
  'utf8',
);

test('criteria search builder uses shared SearchOutlined icon asset', () => {
  assert.match(
    criteriaBuilderSource,
    /import\s+\{\s*SearchOutlined\s*\}\s+from\s+'@\/components\/common\/icons';/,
  );

  assert.doesNotMatch(
    criteriaBuilderSource,
    /import\s+\{\s*SearchOutlined\s*\}\s+from\s+'@ant-design\/icons';/,
  );
});
