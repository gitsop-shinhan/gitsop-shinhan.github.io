import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-feed-screen/index.tsx'),
  'utf8',
);

test('dashboard activity feed screen uses antd Tabs for primary tabs and custom secondary filters', () => {
  assert.match(source, /import\s+\{\s*Button,\s*Spin,\s*Tabs,\s*Typography,\s*Breadcrumb,\s*\}\s+from\s+'antd';/);
  assert.match(source, /const\s+primaryTabItems\s*=\s*data\.primaryTabs\.map/);
  assert.match(source, /<Tabs[\s\S]*activeKey=\{data\.activePrimaryTab\}[\s\S]*items=\{primaryTabItems\}/);
  assert.match(source, /data\.secondaryFilters && data\.secondaryFilters\.length > 0/);
  assert.match(source, /className=\{selected \? styles\.secondaryFilterActive : styles\.secondaryFilter\}/);
  assert.doesNotMatch(source, /activeKey=\{data\.activeSecondaryFilter\}/);
  assert.doesNotMatch(source, /items=\{secondaryFilterItems\}/);
});

test('dashboard activity feed screen centers the empty activity state within the page body', () => {
  assert.match(source, /<ReviewThreadList[\s\S]*emptyStateLayout="centered"/);
});
