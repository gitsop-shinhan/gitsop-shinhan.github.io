import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/tags/tags-screen/tags-screen.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/tags/tags-screen/tags-screen.module.css'),
  'utf8',
);

test('tags screen uses the merge-requests style Input.Search while keeping its own width rules', () => {
  assert.match(screenSource, /<Input\.Search[\s\S]*className=\{styles\.searchInput\}/);
  assert.match(screenSource, /allowClear/);
  assert.doesNotMatch(screenSource, /prefix=\{<SearchOutlined \/>}/);
  assert.match(cssSource, /\.searchInput\s*\{[\s\S]*max-width:\s*430px;/);
  assert.match(cssSource, /\.searchInput\s*\{[\s\S]*flex:\s*1 1 320px;/);
});

test('tags screen keeps the list container surface transparent while preserving token-driven borders', () => {
  assert.match(screenSource, /const listContainerStyle = useMemo<CSSProperties>\(\(\) => \(\{[\s\S]*background:\s*'transparent',/);
  assert.match(screenSource, /border:\s*`\$\{token\.lineWidth\}px solid \$\{token\.colorBorderSecondary\}`/);
  assert.match(screenSource, /className=\{styles\.listContainer\} style=\{listContainerStyle\}/);
  assert.doesNotMatch(screenSource, /background:\s*token\.colorBgContainer/);
});

test('tags screen does not cap the list container height or open an inner vertical scroller', () => {
  assert.doesNotMatch(screenSource, /maxHeight:\s*'calc\(100vh - 320px\)'/);
  assert.doesNotMatch(screenSource, /overflow:\s*'auto'/);
});

test('tags screen relies on the shared repo layout top spacing instead of adding its own 18px top padding', () => {
  const screenBlock = cssSource.match(/\.screen\s*\{[^}]*\}/)?.[0] ?? '';

  assert.doesNotMatch(screenBlock, /padding:\s*18px 0 24px;/);
  assert.doesNotMatch(screenBlock, /padding-top:\s*18px;/);
  assert.match(screenBlock, /padding:\s*0 0 24px;/);
});
