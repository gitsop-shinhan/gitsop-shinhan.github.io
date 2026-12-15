import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-personal-panel.module.css'),
  'utf8',
);

test('forest quarter navigation keeps dedicated round button classes', () => {
  const quarterNavButtonMatches = source.match(/className=\{styles\.quarterNavButton\}/g) ?? [];

  assert.equal(quarterNavButtonMatches.length, 2);
  assert.match(source, /icon=\{<LeftOutlined \/>\}/);
  assert.match(source, /icon=\{<RightOutlined \/>\}/);
});

test('forest quarter navigation styles match the figma size', () => {
  const quarterNavButtonBlock = css.match(/\.quarterNavButton\s*\{[^}]+\}/)?.[0] ?? '';
  const quarterNavHoverBlock = css.match(/\.quarterNavButton:not\(:disabled\):hover,[^}]+\}/)?.[0] ?? '';
  const quarterNavIconBlock = css.match(/\.quarterNavButton\s*:global\(\.ant-btn-icon\)\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(quarterNavButtonBlock, /width:\s*28px/);
  assert.match(quarterNavButtonBlock, /min-width:\s*28px/);
  assert.match(quarterNavButtonBlock, /height:\s*28px/);
  assert.match(quarterNavButtonBlock, /padding-inline:\s*0/);
  assert.match(quarterNavHoverBlock, /border-color:\s*var\(--forest-button-border\)/);
  assert.match(quarterNavHoverBlock, /background:\s*var\(--forest-button-bg\)/);
  assert.match(quarterNavIconBlock, /font-size:\s*14px/);
});

test('forest quarter navigation disables previous movement at the two-year limit', () => {
  assert.match(source, /const isPreviousQuarterDisabled = isQuarterLoading \|\| !canShiftForestQuarterPeriod\(period, -1, currentQuarterPeriod\);/);
  assert.match(source, /disabled=\{isPreviousQuarterDisabled\}/);
  assert.match(source, /if \(delta < 0 && !canShiftForestQuarterPeriod\(period, delta, currentQuarterPeriod\)\) \{\s*return;\s*\}/);
});
