import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardPageTsx = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.tsx'),
  'utf8',
);

const dashboardPageCss = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.module.css'),
  'utf8',
);

test('dashboard activity and forest panels use distinct fixed widths', () => {
  assert.match(
    dashboardPageTsx,
    /<DashboardActivityThreadPanel[\s\S]+className=\{styles\.recentActivitySection\}/,
  );
  assert.match(
    dashboardPageTsx,
    /<DashboardPersonalPanel[\s\S]+className=\{styles\.myForestSection\}/,
  );
  assert.doesNotMatch(dashboardPageTsx, /styles\.activitySection/);

  const recentActivityBlock = dashboardPageCss.match(/\.recentActivitySection\s*\{[^}]+\}/)?.[0] ?? '';
  const myForestBlock = dashboardPageCss.match(/\.myForestSection\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(dashboardPageCss, /\.activitySection\s*\{/);
  assert.doesNotMatch(dashboardPageCss, /\.activitySectionHeader\s*\{/);
  assert.doesNotMatch(dashboardPageCss, /\.activityPanel\s*\{/);
  assert.doesNotMatch(dashboardPageCss, /\.commitActivityPanel\s*\{/);
  assert.match(dashboardPageCss, /\.revealActivities > \*/);
  assert.match(dashboardPageCss, /\.revealActivities > :nth-child\(1\)/);
  assert.match(dashboardPageCss, /\.revealActivities > :nth-child\(2\)/);
  assert.match(recentActivityBlock, /width:\s*972px;/);
  assert.match(recentActivityBlock, /flex:\s*0 0 972px;/);
  assert.match(recentActivityBlock, /height:\s*684px/);
  assert.match(recentActivityBlock, /min-height:\s*0;/);
  assert.match(myForestBlock, /width:\s*608px;/);
  assert.match(myForestBlock, /flex:\s*0 0 608px;/);
  assert.match(myForestBlock, /height:\s*684px/);
  assert.match(myForestBlock, /min-height:\s*0;/);
});
