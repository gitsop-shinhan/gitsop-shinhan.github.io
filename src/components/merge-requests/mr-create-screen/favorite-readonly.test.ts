import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

test('mr create repository favorite indicator is read-only', () => {
  assert.doesNotMatch(
    mrCreateScreenSource,
    /useFavorites/,
  );
  assert.doesNotMatch(
    mrCreateScreenSource,
    /toggleFavorite\(/,
  );
  assert.match(
    mrCreateScreenSource,
    /resolvedData\.repository\?\.favorite/,
  );
});
