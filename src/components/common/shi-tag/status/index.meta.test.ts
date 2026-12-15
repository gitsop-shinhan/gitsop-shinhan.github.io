import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const statusTagSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/status/index.tsx'),
  'utf8',
);

test('CommonStatusTag uses preset palette map tokens for semantic tones', () => {
  assert.match(statusTagSource, /green2/);
  assert.match(statusTagSource, /green5/);
  assert.match(statusTagSource, /green8/);
  assert.match(statusTagSource, /gold2/);
  assert.match(statusTagSource, /gold5/);
  assert.match(statusTagSource, /gold8/);
  assert.match(statusTagSource, /red2/);
  assert.match(statusTagSource, /red4/);
  assert.match(statusTagSource, /red8/);
});
