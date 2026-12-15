import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/branches/branches-screen/index.tsx'),
  'utf8',
);

const screenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/branches/branches-screen/branches-screen.module.css',
  ),
  'utf8',
);

test('branches screen truncates commit author names with Typography ellipsis', () => {
  assert.match(screenSource, /Typography/);
  assert.match(
    screenSource,
    /<Text className=\{styles\.authorName\} ellipsis=\{\{ tooltip: value \|\| '-' \}\}>/,
  );
  assert.match(
    screenCssSource,
    /\.authorCell\s*\{[^}]*min-width:\s*0;[^}]*\}/,
  );
  assert.match(
    screenCssSource,
    /\.authorName\s*\{[^}]*flex:\s*1;[^}]*min-width:\s*0;[^}]*\}/,
  );
});
