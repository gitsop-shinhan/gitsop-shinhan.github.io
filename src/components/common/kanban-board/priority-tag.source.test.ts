import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/kanban-board/index.tsx'),
  'utf8',
);

test('kanban board uses ShiTagBasicStatus for card priority badges', () => {
  assert.match(
    source,
    /import ShiTagBasicStatus, \{ type ShiTagBasicStatusTone \} from '@\/components\/common\/shi-tag\/basic-status';/,
  );
  assert.match(source, /<ShiTagBasicStatus[\s\S]*value=\{badge\.label\}/);
});
