import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const globalsCssSource = readFileSync(
  join(process.cwd(), 'src/app/globals.css'),
  'utf8',
);

test('forces Ant Empty simple preset to use the shared 184x117 illustration size in the gitsop scope', () => {
  assert.match(
    globalsCssSource,
    /\.gitsop\s+\.ant-empty-normal\s+\.ant-empty-image\s*\{[\s\S]*height:\s*117px\s*!important;[\s\S]*\}/,
  );
  assert.match(
    globalsCssSource,
    /\.gitsop\s+\.ant-empty-normal\s+\.ant-empty-image\s+svg\s*\{[\s\S]*width:\s*184px\s*!important;[\s\S]*height:\s*117px\s*!important;[\s\S]*\}/,
  );
});
