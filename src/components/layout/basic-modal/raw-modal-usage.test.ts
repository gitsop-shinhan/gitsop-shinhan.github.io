import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

test('raw Modal usage is limited to BasicModal internals', () => {
  const output = execFileSync(
    'rg',
    ['-n', "<Modal|import \\{[^}]*\\bModal\\b[^}]*\\} from 'antd'", 'src/components', 'src/app', '-g', '*.tsx'],
    {
      cwd: repoRoot,
      encoding: 'utf8',
    },
  );

  const matches = output
    .trim()
    .split('\n')
    .filter(Boolean)
    .filter((line) => !line.includes('src/components/layout/basic-modal/index.tsx'));

  assert.deepEqual(matches, []);
});
