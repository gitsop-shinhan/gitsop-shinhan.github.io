import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/services/apis.ts'),
  'utf8',
);

test('apis service exposes ticket comment create endpoint through compatibility wrapper', () => {
  assert.match(
    source,
    /import \{ getUserActivity as getUserActivityRaw,\s*postUserActivityTaskId as postUserActivityTaskIdRaw \} from '\.\.\/\.\.\/lib\/api-sdk\/src\/endpoints\/user';/,
  );
  assert.match(
    source,
    /const postUserActivityTaskIdCompat = postUserActivityTaskIdRaw as unknown as \(/,
  );
  assert.match(
    source,
    /postUserActivityTaskIdCompat as postUserActivityTaskId,/,
  );
});
