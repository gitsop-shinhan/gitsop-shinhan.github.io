import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardPageTsx = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.tsx'),
  'utf8',
);

test('dashboard greeting title removes both top and bottom margins', () => {
  assert.match(
    dashboardPageTsx,
    /<Title level=\{2\} style=\{\{ marginTop: 0, marginBottom: 0 \}\}>/,
  );
});
