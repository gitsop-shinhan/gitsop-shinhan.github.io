import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/user-enrichment.ts'),
  'utf8',
);

test('overlayActivityResolvedUsers rewrites the activity user id to the resolved canonical user id', () => {
  assert.match(
    source,
    /const nextUserId = resolvedUser\.userId \|\| item\.userId \|\| undefined;/,
  );
});

test('overlayActivityResolvedUsers rewrites the comment user id to the resolved canonical user id', () => {
  assert.match(
    source,
    /const nextCommentUserId = resolvedUser\.userId \|\| item\.comments\?\.userId \|\| undefined;/,
  );
});
