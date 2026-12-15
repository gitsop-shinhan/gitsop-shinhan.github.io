import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/common/shi-tag/id-label/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/common/shi-tag/id-label/index.module.css',
  ),
  'utf8',
);

test('shi tag id label supports git and pms identifiers with shared sizing rules', () => {
  assert.match(tsx, /git: 'Git ID:'/);
  assert.match(tsx, /pms: 'PMS ID:'/);
  assert.match(tsx, /export type ShiTagIdLabelMode = 'gitPms' \| 'mr';/);
  assert.match(tsx, /mode\?: ShiTagIdLabelMode;/);
  assert.match(tsx, /mode = 'gitPms'/);
  assert.match(tsx, /'--shi-tag-id-height': '24px'/);
  assert.match(tsx, /return '202px';/);
  assert.doesNotMatch(css, /:global\(\.ant-/);
});

test('shi tag id label uses the figma token styling for git and pms pills', () => {
  assert.match(tsx, /const isMrMode = mode === 'mr';/);
  assert.match(tsx, /'--shi-tag-id-bg': isMrMode \? token\.colorFill : token\.colorFillTertiary \?\? token\.colorBgContainer/);
  assert.match(tsx, /'--shi-tag-id-border-color': token\.colorBorder/);
  assert.match(tsx, /'--shi-tag-id-border-width': `\$\{token\.lineWidth\}px`/);
  assert.match(tsx, /'--shi-tag-id-radius': `\$\{token\.borderRadius\}px`/);
  assert.match(tsx, /'--shi-tag-id-line-height': '16px'/);
  assert.match(tsx, /'--shi-tag-id-label-color': token\.colorTextTertiary \?\? token\.colorTextSecondary/);
  assert.match(tsx, /const valueFontWeight = Math\.max\(token\.fontWeightStrong - 100, 500\);/);
  assert.match(tsx, /'--shi-tag-id-value-weight': `\$\{valueFontWeight\}`/);
  assert.match(css, /\.value\s*\{[\s\S]*font-family:\s*var\(--font-family-code-stack\);/);
});

test('shi tag id label can render as a clickable control when an action is provided', () => {
  assert.match(tsx, /onClick\?: \(\) => void;/);
  assert.match(tsx, /ariaLabel\?: string;/);
  assert.match(tsx, /showLabel\?: boolean;/);
  assert.match(tsx, /showLabel = true/);
  assert.match(tsx, /const label = showLabel \? labelMap\[kind\] : '';/);
  assert.match(tsx, /const content = \(/);
  assert.match(
    tsx,
    /return onClick \? \([\s\S]*<button[\s\S]*type='button'[\s\S]*className=\{buttonClassName\}[\s\S]*aria-label=\{ariaLabel \?\? safeValue\}[\s\S]*onClick=\{onClick\}[\s\S]*\{content\}[\s\S]*<\/button>[\s\S]*\) : content;/,
  );
  assert.match(css, /\.tagButton\s*\{[\s\S]*cursor:\s*pointer;[\s\S]*background:\s*transparent;[\s\S]*\}/);
});
