import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/page.tsx',
  ),
  'utf8',
);

test('defines url-backed pipeline filter tab parsing in the route', () => {
  assert.match(source, /const\s+FILTER_TAB_QUERY_KEY\s*=\s*'tab';/);
  assert.match(source, /type\s+PipelineFilterTabKey\s*=\s*'all'\s*\|\s*'finished';/);
  assert.match(
    source,
    /function\s+parseFilterTabParam\s*\(\s*value:\s*string\s*\|\s*null\s*\)\s*:\s*PipelineFilterTabKey/,
  );
  assert.match(
    source,
    /const\s+currentFilterTab\s*=\s*parseFilterTabParam\(searchParams\.get\(FILTER_TAB_QUERY_KEY\)\);/,
  );
});

test('passes route-managed filter tab props into the pipeline screen', () => {
  assert.match(source, /activeFilterTab=\{currentFilterTab\}/);
  assert.match(source, /onFilterTabChange=\{handleFilterTabChange\}/);
});

test('updates the tab query in the route handler without losing other query params', () => {
  assert.match(source, /const\s+nextSearchParams\s*=\s*new\s+URLSearchParams\(searchParams\.toString\(\)\);/);
  assert.match(source, /nextSearchParams\.delete\(PAGE_QUERY_KEY\);/);
  assert.match(source, /if\s*\(\s*nextTab\s*===\s*'all'\s*\)/);
  assert.match(source, /nextSearchParams\.delete\(FILTER_TAB_QUERY_KEY\);/);
  assert.match(source, /nextSearchParams\.set\(FILTER_TAB_QUERY_KEY,\s*'finished'\);/);
  assert.match(source, /router\.push\(href\);/);
});
