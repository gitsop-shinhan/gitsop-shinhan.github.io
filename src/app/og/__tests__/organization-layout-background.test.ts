import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const organizationLayoutSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/layout.tsx'),
  'utf8',
);

test('treats the organization merge requests page as a layout background route', () => {
  assert.match(
    organizationLayoutSource,
    /pathname === `\/og\/\$\{organizationCode\}\/merge-requests`/,
  );
});

test('uses the layout background token for special organization routes', () => {
  assert.match(
    organizationLayoutSource,
    /background:\s*usesLayoutBackground \? token\.colorBgLayout : token\.colorBgBase/,
  );
});
