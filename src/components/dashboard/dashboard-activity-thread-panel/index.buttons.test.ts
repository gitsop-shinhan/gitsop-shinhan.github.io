import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-thread-panel/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-thread-panel/dashboard-activity-thread-panel.module.css'),
  'utf8',
);

test('activity panel view all button follows the forest action button styling', () => {
  assert.match(source, /import\s+\{[^}]*Button[^}]*Spin[^}]*\}\s+from 'antd';/);
  assert.match(source, /<Button/);
  assert.match(source, /type="default"/);
  assert.match(source, /shape="round"/);
  assert.match(source, /className=\{styles\.actionButton\}/);

  const actionButtonBlock = css.match(/\.actionButton\s*\{[^}]+\}/)?.[0] ?? '';
  const actionButtonHoverBlock = css.match(/\.actionButton:hover,\s*\.actionButton:focus,\s*\.actionButton:active\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(actionButtonBlock, /height:\s*36px/);
  assert.match(actionButtonBlock, /padding-inline:\s*12px/);
  assert.match(actionButtonBlock, /border-color:\s*var\(--color-border-strong\)/);
  assert.match(actionButtonBlock, /background:\s*var\(--color-bg-container\)/);
  assert.match(actionButtonBlock, /color:\s*var\(--color-text-primary\)/);
  assert.match(actionButtonBlock, /box-shadow:\s*none/);
  assert.match(actionButtonHoverBlock, /border-color:\s*var\(--ant-color-primary-border-hover\)/);
  assert.match(actionButtonHoverBlock, /background:\s*var\(--color-bg-container\)/);
  assert.match(actionButtonHoverBlock, /color:\s*var\(--color-text-primary\)/);
});
