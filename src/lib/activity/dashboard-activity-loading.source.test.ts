import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/dashboard/activity/_components/DashboardActivityPageContent.tsx',
  ),
  'utf8',
);

test('activity feed only shows a full loading panel during the initial page fetch', () => {
  assert.match(source, /const currentUserIdentity = getCurrentUserIdentityFromAuthUser\(/);
  assert.doesNotMatch(source, /window\.localStorage\.getItem\('user'\)/);
  assert.match(source, /currentUserId: currentUserIdentity\?\.userId,/);
  assert.match(source, /enabled: !isAuthLoading && Boolean\(currentUserIdentity\?\.userId\),/);
  assert.match(source, /const panelStatus = \(/);
  assert.match(source, /\(\s*isAuthLoading\s*\|\|\s*\(isLoading && activityList\.length === 0\)\s*\)/);
  assert.doesNotMatch(source, /isActivityUsersLoading/);
  assert.doesNotMatch(source, /isActivityTemplateLabelsLoading/);
  assert.doesNotMatch(source, /isActivityPipelinesLoading/);
  assert.doesNotMatch(source, /isSecurityPipelineLoading/);
  assert.doesNotMatch(source, /isSecuritySummaryLoading/);
});
