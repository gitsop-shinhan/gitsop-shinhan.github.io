import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-feed-screen/dashboard-activity-feed-screen.module.css'),
  'utf8',
);

const secondaryFilterBlock = cssSource.match(/\.secondaryFilter,\s*\.secondaryFilterActive\s*\{[\s\S]*?\}/)?.[0] ?? '';
const secondaryFilterActiveBlocks = cssSource.match(/(^|\n)\.secondaryFilterActive\s*\{[\s\S]*?\}/g) ?? [];
const secondaryFilterActiveBlock = secondaryFilterActiveBlocks[secondaryFilterActiveBlocks.length - 1] ?? '';
const secondaryFiltersLayoutBlock = cssSource.match(/\.secondaryFilters\s*\{[\s\S]*?\}/)?.[0] ?? '';

test('dashboard activity secondary filters rely on Ant Design runtime color tokens', () => {
  assert.match(secondaryFilterBlock, /border:\s*1px solid var\(--ant-color-border\);/);
  assert.match(secondaryFilterBlock, /background:\s*var\(--ant-color-bg-card\);/);
  assert.match(secondaryFilterBlock, /color:\s*var\(--ant-color-text-secondary\);/);

  assert.match(secondaryFilterActiveBlock, /border-color:\s*var\(--ant-color-primary-border\);/);
  assert.match(secondaryFilterActiveBlock, /background:\s*var\(--ant-color-primary-bg\);/);
  assert.match(secondaryFilterActiveBlock, /color:\s*var\(--ant-color-primary-text\);/);

  assert.doesNotMatch(secondaryFilterBlock, /#[0-9a-fA-F]{3,8}/);
  assert.doesNotMatch(secondaryFilterActiveBlock, /#[0-9a-fA-F]{3,8}/);
});

test('dashboard activity secondary filter buttons use 8px horizontal gap', () => {
  assert.match(secondaryFiltersLayoutBlock, /gap:\s*8px;/);
});
