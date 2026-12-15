import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/common/tab-count-badge/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/common/tab-count-badge/tab-count-badge.module.css',
  ),
  'utf8',
);

test('tab count badge centralizes the approved Ant badge indicator styling', () => {
  assert.match(tsx, /\bBadge\b/);
  assert.match(tsx, /export interface TabCountBadgeProps/);
  assert.match(tsx, /count:\s*number/);
  assert.match(tsx, /active\?:\s*boolean/);
  assert.match(tsx, /overflowCount\?:\s*number/);
  assert.match(tsx, /showZero\?:\s*boolean/);
  assert.match(tsx, /<Badge[\s\S]*?count=\{count\}/);
  assert.match(tsx, /<Badge[\s\S]*?overflowCount=\{overflowCount\}/);
  assert.match(tsx, /<Badge[\s\S]*?showZero=\{showZero\}/);
  assert.match(tsx, /styles=\{\{[\s\S]*?indicator:/);
  assert.match(tsx, /minWidth:\s*'var\(--ant-badge-indicator-height\)'/);
  assert.match(tsx, /height:\s*'var\(--ant-badge-indicator-height\)'/);
  assert.match(tsx, /fontSize:\s*'var\(--ant-badge-text-font-size\)'/);
  assert.match(tsx, /background:\s*active[\s\S]*?'var\(--ant-color-tag-bg-primary\)'[\s\S]*?'var\(--ant-color-fill-tertiary\)'/);
  assert.match(tsx, /color:\s*active[\s\S]*?'var\(--ant-color-primary\)'[\s\S]*?'var\(--ant-color-text-tertiary\)'/);
  assert.match(tsx, /className=\{rootClassName\}/);
  assert.match(css, /\.root\s*\{/);
  assert.match(css, /display:\s*inline-flex/);
  assert.match(css, /flex-shrink:\s*0/);
});
