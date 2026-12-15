import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css'),
  'utf8',
);

test('embedded empty state uses a 360px minimum height for MR detail tabs', () => {
  assert.match(
    cssSource,
    /\.embeddedEmptyState\s*\{[\s\S]*min-height:\s*360px;[\s\S]*justify-content:\s*center;[\s\S]*\}/,
  );
  assert.doesNotMatch(
    cssSource,
    /\.embeddedPanel\s*\{/,
  );
});

test('pipeline list screen relies on the shared repo layout top spacing instead of adding its own 18px top padding', () => {
  const screenBlock = cssSource.match(/\.screen\s*\{[^}]*\}/)?.[0] ?? '';

  assert.doesNotMatch(screenBlock, /padding:\s*18px 0 24px;/);
  assert.doesNotMatch(screenBlock, /padding-top:\s*18px;/);
  assert.match(screenBlock, /padding:\s*0 0 24px;/);
});
