import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardPageTsx = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/dashboard/page.tsx',
  ),
  'utf8',
);

const dashboardPageCss = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/dashboard/page.module.css',
  ),
  'utf8',
);

const dashboardMrSubCss = readFileSync(
  join(
    process.cwd(),
    'src/components/common/shi-dashboardmr-sub/index.module.css',
  ),
  'utf8',
);

test('shared neutral dashboard MR card owns the secondary border treatment', () => {
  const cardBlock = dashboardMrSubCss.match(/\.card\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(cardBlock, /border:\s*1px solid var\(--ant-color-border-secondary\);/);
});

test('dashboard page does not apply a task-card-only visual override', () => {
  assert.doesNotMatch(dashboardPageTsx, /className=\{styles\.taskCard\}/);
  assert.doesNotMatch(dashboardPageCss, /\.taskCard\b/);
});
