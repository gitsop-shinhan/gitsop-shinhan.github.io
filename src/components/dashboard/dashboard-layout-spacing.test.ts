import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardPageCss = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.module.css'),
  'utf8',
);

test('dashboard left column keeps the requested vertical rhythm between major sections', () => {
  const leftColumnBlock = dashboardPageCss.match(/\.leftColumn\s*\{[^}]+\}/)?.[0] ?? '';
  const favoritesSectionShellBlock = dashboardPageCss.match(/\.favoritesSectionShell\s*\{[^}]+\}/)?.[0] ?? '';
  const bottomSectionBlock = dashboardPageCss.match(/\.bottomSection\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(leftColumnBlock, /gap:\s*24px;/);
  assert.match(favoritesSectionShellBlock, /margin-top:\s*24px;/);
  assert.doesNotMatch(bottomSectionBlock, /margin-top:/);
});
