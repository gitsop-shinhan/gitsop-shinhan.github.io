import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/securities/securities-screen/securities-screen.tsx',
  ),
  'utf8',
);

const screenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/securities/securities-screen/securities-screen.module.css',
  ),
  'utf8',
);

test('securities screen no longer exposes a dedicated leading search slot', () => {
  assert.doesNotMatch(screenSource, /leadingSearchControl/);
});

test('securities screen wires stage summary job clicks to a pipeline selection action', () => {
  assert.match(screenSource, /<PipelineStageSummary[\s\S]*onSelectJob=\{/);
  assert.match(screenSource, /actions\.onSelectPipelineBuild/);
});

test('securities screen groups scan tabs and result area without an extra vertical gap', () => {
  assert.match(screenSource, /<div className=\{styles\.resultsSection\}>[\s\S]*<Tabs/);
  assert.match(screenSource, /<div className=\{styles\.resultsSection\}>[\s\S]*<div className=\{styles\.resultArea\}>/);
  assert.match(screenCssSource, /\.resultsSection\s*\{[\s\S]*display:\s*flex;/);
  assert.match(screenCssSource, /\.resultsSection\s*\{[\s\S]*flex-direction:\s*column;/);
  assert.match(screenCssSource, /\.resultsSection\s*\{[\s\S]*gap:\s*0;/);
});

test('securities screen auto-loads additional rows through a sentinel', () => {
  assert.match(screenSource, /const sentinelRef = useRef<HTMLDivElement \| null>\(null\);/);
  assert.match(screenSource, /const lockRef = useRef\(false\);/);
  assert.match(screenSource, /const shouldObserve = data\.hasMore[\s\S]*&& !data\.isLoadingMore[\s\S]*&& !data\.errorMessage;/);
  assert.match(
    screenSource,
    /lockRef\.current = true;[\s\S]*void Promise\.resolve\(actions\.onLoadMore\(\)\)[\s\S]*\.finally\(\(\) => \{[\s\S]*lockRef\.current = false;[\s\S]*\}\);/,
  );
  assert.match(screenSource, /data\.hasMore \? <div ref=\{sentinelRef\} className=\{styles\.loadMoreSentinel\} aria-hidden \/> : null/);
});

test('securities scan tabs reuse the MR detail card-tab visual contract', () => {
  assert.match(screenCssSource, /\.scanTabs\s*\{[\s\S]*margin-top:\s*4px;/);
  assert.match(screenCssSource, /\.scanTabs :global\(\.ant-tabs-nav\)\s*\{[\s\S]*margin-bottom:\s*0;/);
  assert.match(
    screenCssSource,
    /\.scanTabs :global\(\.ant-tabs-nav::before\)\s*\{[\s\S]*border-bottom:\s*1px solid var\(--ant-color-border-secondary,\s*var\(--ant-color-border\)\)\s*!important;/,
  );
  assert.match(screenCssSource, /\.scanTabs :global\(\.ant-tabs-tab\)\s*\{[\s\S]*border-radius:\s*10px 10px 0 0 !important;/);
  assert.match(screenCssSource, /\.scanTabs :global\(\.ant-tabs-tab-active\)\s*\{[\s\S]*border-bottom-color:\s*transparent !important;/);
  assert.match(screenCssSource, /\.scanTabs :global\(\.ant-tabs-tab-btn\)\s*\{[\s\S]*font-size:\s*14px;/);
});
