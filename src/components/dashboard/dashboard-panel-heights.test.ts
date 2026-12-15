import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const activityCss = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-thread-panel/dashboard-activity-thread-panel.module.css'),
  'utf8',
);

const forestCss = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-personal-panel.module.css'),
  'utf8',
);

test('dashboard activity and forest panels can stretch to the shared fixed height', () => {
  const activityRootBlock = activityCss.match(/\.root\s*\{[^}]+\}/)?.[0] ?? '';
  const activityHeaderBlock = activityCss.match(/\.header\s*\{[^}]+\}/)?.[0] ?? '';
  const activityPanelBlock = activityCss.match(/\.panel\s*\{[^}]+\}/)?.[0] ?? '';
  const forestHeaderBlock = forestCss.match(/\.header\s*\{[^}]+\}/)?.[0] ?? '';
  const forestPanelBlock = forestCss.match(/\.panel\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(activityRootBlock, /height:\s*100%;/);
  assert.doesNotMatch(activityRootBlock, /max-height:\s*600px;/);
  assert.match(activityHeaderBlock, /border-bottom:\s*1px solid var\(--ant-color-border-secondary\);/);
  assert.doesNotMatch(activityHeaderBlock, /border:\s*1px solid/);
  assert.match(activityPanelBlock, /border-top:\s*none;/);
  assert.match(activityPanelBlock, /padding:\s*24px;/);
  assert.doesNotMatch(activityPanelBlock, /padding:\s*12px 24px 24px;/);
  assert.doesNotMatch(activityPanelBlock, /border:\s*1px solid/);
  assert.match(forestHeaderBlock, /border-bottom:\s*1px solid var\(--ant-color-border-secondary\);/);
  assert.doesNotMatch(forestHeaderBlock, /border:\s*1px solid/);
  assert.match(forestPanelBlock, /flex:\s*1;/);
  assert.match(forestPanelBlock, /min-height:\s*0;/);
  assert.match(forestPanelBlock, /border-top:\s*none;/);
  assert.doesNotMatch(forestPanelBlock, /border:\s*1px solid/);
});
