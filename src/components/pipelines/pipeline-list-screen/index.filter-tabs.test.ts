import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/index.tsx'),
  'utf8',
);
const cssSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css'),
  'utf8',
);

test('pipeline list screen exposes route-controlled filter tab props and resolves active tab from them', () => {
  assert.match(source, /activeFilterTab\?:\s*'all'\s*\|\s*'finished';/);
  assert.match(source, /onFilterTabChange\?:\s*\(tab:\s*'all'\s*\|\s*'finished'\)\s*=>\s*void;/);
  assert.match(source, /const\s+resolvedActiveFilterTab\s*=\s*activeFilterTab\s*\?\?\s*'all';/);
  assert.doesNotMatch(source, /const\s+\[activeFilter,\s*setActiveFilter\]\s*=\s*useState<'all'\s*\|\s*'finished'>\('all'\);/);
  assert.doesNotMatch(source, /void\s+activeFilterTab;/);
  assert.doesNotMatch(source, /void\s+onFilterTabChange;/);
});

test('pipeline list screen renders the filter header with antd Tabs and tab count badges', () => {
  assert.match(source, /import\s*\{\s*[^}]*Tabs[^}]*\}\s*from\s*'antd';/);
  assert.match(source, /import\s+TabCountBadge\s+from\s+'@\/components\/common\/tab-count-badge';/);
  assert.match(source, /const\s+filterTabItems\s*=\s*useMemo<TabsProps\['items'\]>\(\(\)\s*=>\s*\(\[/);
  assert.match(source, /key:\s*'all'[\s\S]*label:\s*\([\s\S]*TabCountBadge[\s\S]*count=\{resolvedData\.items\.length\}[\s\S]*active=\{resolvedActiveFilterTab === 'all'\}/);
  assert.match(source, /key:\s*'finished'[\s\S]*label:\s*\([\s\S]*TabCountBadge[\s\S]*count=\{finishedItems\.length\}[\s\S]*active=\{resolvedActiveFilterTab === 'finished'\}/);
  assert.match(source, /<Tabs[\s\S]*activeKey=\{resolvedActiveFilterTab\}[\s\S]*items=\{filterTabItems\}[\s\S]*onChange=\{\(nextTab\)/);
  assert.match(source, /onChange=\{\(nextTab\)\s*=>\s*onFilterTabChange\?\.\(nextTab as 'all' \| 'finished'\)\}/);
});

test('pipeline list screen scopes the tabs row styling and removes the default antd underline', () => {
  assert.match(source, /styles\.filterTabs/);
  assert.match(cssSource, /\.filterTabs\s*\{/);
  assert.match(cssSource, /\.filterTabs :global\(\.ant-tabs-nav\)\s*\{\s*margin:\s*0\s*!important;/s);
  assert.match(cssSource, /\.filterTabs :global\(\.ant-tabs-ink-bar\)\s*\{\s*display:\s*none\s*!important;/s);
  assert.match(cssSource, /\.filterTabs :global\(\.ant-tabs-nav::before\)\s*\{\s*display:\s*none\s*!important;/s);
});
