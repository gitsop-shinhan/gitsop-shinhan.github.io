import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupSearchDropdown.tsx'),
  'utf8',
);

test('group search dropdown does not mount Input.Search as a controlled AutoComplete child', () => {
  assert.doesNotMatch(
    tsx,
    /<AutoComplete\b[\s\S]*?<Input\.Search[\s\S]*?value=\{searchValue\}/,
  );
});
