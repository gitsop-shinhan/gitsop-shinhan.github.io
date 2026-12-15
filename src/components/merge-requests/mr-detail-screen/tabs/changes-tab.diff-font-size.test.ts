import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const themeSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.theme.ts',
  ),
  'utf8',
);

test('changes diff theme keeps the shared 12px diff font size', () => {
  assert.match(themeSource, /fontSize:\s*'12px',/);
});
