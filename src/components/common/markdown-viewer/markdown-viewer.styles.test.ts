import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const markdownViewerCss = readFileSync(
  join(process.cwd(), 'src/components/common/markdown-viewer/markdown-viewer.module.css'),
  'utf8',
);

test('markdown viewer wraps long markdown text and code block lines', () => {
  assert.match(
    markdownViewerCss,
    /\.markdown\s*\{[^}]*word-break:\s*break-word;[^}]*overflow-wrap:\s*anywhere;[^}]*}/,
  );
  assert.match(
    markdownViewerCss,
    /\.markdown pre\s*\{[^}]*white-space:\s*pre-wrap;[^}]*word-break:\s*break-word;[^}]*overflow-wrap:\s*anywhere;[^}]*}/,
  );
});
