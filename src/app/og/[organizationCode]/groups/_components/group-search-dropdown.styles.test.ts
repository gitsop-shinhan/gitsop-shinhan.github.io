import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const css = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupSearchDropdown.module.css'),
  'utf8',
);

test('group search dropdown panel uses Ant surface tokens with existing fallbacks', () => {
  const panelBlock = css.match(/\.dropdownPanel\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(
    panelBlock,
    /top:\s*calc\(100%\s*\+\s*var\(--ant-margin-xs,\s*8px\)\);/,
  );
  assert.match(
    panelBlock,
    /padding:\s*var\(--ant-padding-xxs,\s*4px\);/,
  );
  assert.match(
    panelBlock,
    /border:\s*1px solid var\(--ant-colorBorderSecondary,\s*var\(--color-border-strong\)\);/,
  );
  assert.match(
    panelBlock,
    /border-radius:\s*var\(--ant-border-radius-lg,\s*var\(--border-radius\)\);/,
  );
  assert.match(
    panelBlock,
    /background:\s*var\(--ant-colorBgElevated,\s*var\(--color-bg-container\)\);/,
  );
  assert.match(
    panelBlock,
    /box-shadow:\s*var\(--ant-boxShadowSecondary,\s*var\(--shadow-dropdown\)\);/,
  );
  assert.match(
    panelBlock,
    /max-height:\s*calc\(\s*\(var\(--ant-control-height,\s*36px\)\s*\*\s*var\(--group-search-dropdown-visible-option-count,\s*6\)\)\s*\+\s*\(var\(--ant-padding-xxs,\s*4px\)\s*\*\s*2\)\s*\);/,
  );
  assert.match(
    panelBlock,
    /overflow-y:\s*auto;/,
  );
  assert.match(
    panelBlock,
    /overflow-x:\s*hidden;/,
  );
  assert.match(
    panelBlock,
    /-ms-overflow-style:\s*none;/,
  );
  assert.match(
    panelBlock,
    /scrollbar-width:\s*none;/,
  );
});

test('group search dropdown panel hides the webkit scrollbar while keeping scroll', () => {
  const scrollbarBlock = css.match(/\.dropdownPanel::-webkit-scrollbar\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(scrollbarBlock, /display:\s*none;/);
});

test('group search dropdown options use Ant spacing and typography tokens', () => {
  const optionBlock = css.match(/\.dropdownOption > span\s*\{[^}]+\}/)?.[0] ?? '';
  const hoverBlock = css.match(
    /\.dropdownOption:hover:not\(:disabled\) > span,\s*\.dropdownOption:focus-visible:not\(:disabled\) > span\s*\{[^}]+\}/,
  )?.[0] ?? '';

  assert.match(
    optionBlock,
    /min-height:\s*var\(--ant-control-height,\s*36px\);/,
  );
  assert.match(
    optionBlock,
    /padding:\s*var\(--ant-padding-xxs,\s*4px\)\s+var\(--ant-padding-sm,\s*12px\)\s+var\(--ant-padding-xxs,\s*4px\)\s+var\(--ant-padding-lg,\s*24px\);/,
  );
  assert.match(
    optionBlock,
    /color:\s*var\(--ant-colorText,\s*var\(--color-text-primary\)\);/,
  );
  assert.match(
    optionBlock,
    /font-family:\s*var\(--ant-font-family,\s*var\(--font-family\)\);/,
  );
  assert.match(
    optionBlock,
    /font-size:\s*var\(--ant-font-size,\s*14px\);/,
  );
  assert.match(
    optionBlock,
    /line-height:\s*var\(--ant-line-height,\s*1\.5714285714\);/,
  );
  assert.match(
    hoverBlock,
    /background:\s*var\(--ant-control-item-bg-hover,\s*var\(--color-bg-hover\)\);/,
  );
});
