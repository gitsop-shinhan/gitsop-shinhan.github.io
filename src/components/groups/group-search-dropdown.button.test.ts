import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/_components/GroupSearchDropdown.tsx',
  ),
  'utf8',
);

test('group search dropdown uses an explicit default search button instead of the filled boolean enter button', () => {
  assert.match(
    tsx,
    /enterButton=\{actions\.onSubmitSearch\s*\?\s*<Button type='default' icon=\{<SearchOutlined \/>\} \/>\s*:\s*false\}/,
  );
  assert.doesNotMatch(
    tsx,
    /enterButton=\{Boolean\(actions\.onSubmitSearch\)\}/,
  );
});
