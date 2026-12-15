import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const organizationLayoutTsx = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/layout.tsx'),
  'utf8',
);

test('organization layout applies the dashboard background token only on the dashboard page', () => {
  assert.match(organizationLayoutTsx, /usePathname/);
  assert.match(organizationLayoutTsx, /theme\.useToken\(\)/);
  assert.match(
    organizationLayoutTsx,
    /const usesLayoutBackground = pathname === `\/og\/\$\{organizationCode\}\/dashboard`\s*\|\|\s*pathname === `\/og\/\$\{organizationCode\}\/merge-requests`;/,
  );
  assert.match(
    organizationLayoutTsx,
    /background:\s*usesLayoutBackground \? token\.colorBgLayout : token\.colorBgBase,/,
  );
});
