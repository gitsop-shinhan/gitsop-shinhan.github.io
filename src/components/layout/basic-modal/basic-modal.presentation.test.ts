import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/layout/basic-modal/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/layout/basic-modal/index.module.css'),
  'utf8',
);

test('basic modal uses the figma shell spacing and typography', () => {
  assert.match(source, /padding:\s*'24px 24px 16px'/);
  assert.match(source, /body:\s*\{\s*padding:\s*'24px 24px 24px'/);
  assert.match(source, /padding:\s*'12px 24px 20px'/);
  assert.match(source, /gap:\s*8/);

  const containerBlock = css.match(/\.root :global\(.ant-modal-container\)\s*\{[^}]+\}/)?.[0] ?? '';
  const titleBlock = css.match(/\.title\s*\{[^}]+\}/)?.[0] ?? '';
  const actionButtonBlock = css.match(/\.actionButton\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(containerBlock, /border-radius:\s*var\(--ant-border-radius-lg, 12px\);/);
  assert.match(titleBlock, /font-size:\s*20px;/);
  assert.match(titleBlock, /font-weight:\s*var\(--ant-font-weight-strong, 600\);/);
  assert.match(titleBlock, /line-height:\s*28px;/);
  assert.match(actionButtonBlock, /min-width:\s*100px;/);
  assert.match(actionButtonBlock, /height:\s*36px;/);
  assert.match(actionButtonBlock, /line-height:\s*22px;/);
});
