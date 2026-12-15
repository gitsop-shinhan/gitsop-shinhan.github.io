import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/common/diff/code-diff-viewer/index.tsx',
  ),
  'utf8',
);
const css = readFileSync(
  join(
    process.cwd(),
    'src/components/common/diff/code-diff-viewer/code-diff-viewer.module.css',
  ),
  'utf8',
);

test('diff header avoids mixing border shorthand with borderBottom during collapse rerenders', () => {
  const headerStyleBlock = tsx.match(
    /<Flex\s+justify="space-between"[\s\S]*?style=\{\{([\s\S]*?)\}\}\s*onClick=\{onToggleCollapse\}/,
  )?.[1] ?? '';

  assert.doesNotMatch(headerStyleBlock, /\bborder:\s*`1px solid \$\{resolvedTheme\.borderColor\}`/);
  assert.match(headerStyleBlock, /borderTop:\s*`1px solid \$\{resolvedTheme\.borderColor\}`/);
  assert.match(headerStyleBlock, /borderRight:\s*`1px solid \$\{resolvedTheme\.borderColor\}`/);
  assert.match(headerStyleBlock, /borderLeft:\s*`1px solid \$\{resolvedTheme\.borderColor\}`/);
  assert.match(headerStyleBlock, /borderBottom:\s*collapsed\s*\?\s*`1px solid \$\{resolvedTheme\.borderColor\}`\s*:\s*'none'/);
});

test('code diff viewer allows callers to hide the built-in header when an outer shell renders file metadata', () => {
  assert.match(tsx, /showHeader\s*=\s*true/);
  assert.match(tsx, /\{showHeader \? \(/);
});

test('code diff viewer allows callers to hide built-in line numbers without affecting custom gutters', () => {
  assert.match(tsx, /showLineNumbers\?: boolean;/);
  assert.match(tsx, /showLineNumbers\s*=\s*true/);
  assert.match(tsx, /const resolvedRenderGutter:\s*RenderGutter \| undefined = !showLineNumbers && !renderGutter/);
  assert.match(tsx, /const resolvedGutterClassName = !showLineNumbers/);
  assert.match(tsx, /gutterClassName=\{resolvedGutterClassName\}/);
  assert.match(tsx, /className=\{resolvedDiffClassName\}/);
  assert.match(tsx, /renderGutter=\{resolvedRenderGutter\}/);
});

test('code diff viewer applies the shared 12px code font size to the diff body container', () => {
  const resolvedThemeBlock = tsx.match(
    /const resolvedTheme = \{([\s\S]*?)\n  \};/,
  )?.[1] ?? '';
  const bodyStyleBlock = tsx.match(
    /<div\s+style=\{\{([\s\S]*?)\}\}\s+data-language=\{normalizedLanguage\}/,
  )?.[1] ?? '';

  assert.match(resolvedThemeBlock, /fontSize:\s*'12px',/);
  assert.match(bodyStyleBlock, /fontSize:\s*resolvedTheme\.fontSize,/);
});

test('code diff viewer clips diff rows inside the rounded body frame', () => {
  const bodyStyleBlock = tsx.match(
    /<div\s+style=\{\{([\s\S]*?)\}\}\s+data-language=\{normalizedLanguage\}/,
  )?.[1] ?? '';

  assert.match(bodyStyleBlock, /overflow:\s*'hidden',/);
});

test('marker-only gutter styling keeps narrow width, insert-delete emphasis, and neutral omit guides', () => {
  assert.match(css, /\.diffMarkerOnly :global\(\.diff-gutter-col\)\s*\{[\s\S]*width:\s*1\.5ch !important;/);
  assert.match(css, /\.diffMarkerOnly :global\(\.diff-gutter\)\s*\{[\s\S]*width:\s*1\.5ch;/);
  assert.match(css, /\.diffMarkerOnly :global\(\.diff-gutter\.diff-gutter-insert\)\s*\{[\s\S]*background-color:\s*var\(--diff-gutter-insert-background-color\)\s*!important;/);
  assert.match(css, /\.diffMarkerOnly :global\(\.diff-gutter\.diff-gutter-delete\)\s*\{[\s\S]*background-color:\s*var\(--diff-gutter-delete-background-color\)\s*!important;/);
  assert.match(css, /\.diffMarkerOnly :global\(\.diff-gutter-omit:before\)\s*\{[\s\S]*background-color:\s*var\(--diff-color-border-subtle\)\s*!important;/);
});
