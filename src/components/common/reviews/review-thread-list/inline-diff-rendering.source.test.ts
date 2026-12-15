import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const sourcePath = fileURLToPath(new URL('./index.tsx', import.meta.url));

test('review-thread-list resolves inline diff rendering through the shared helper', async () => {
  const source = await readFile(sourcePath, 'utf8');

  assert.match(source, /resolveActivityInlineDiffRenderPreset/);
  assert.match(source, /const threadActivityRenderPreset = resolveActivityInlineDiffRenderPreset\(resolvedActivityRenderPreset,\s*hasInlineDiffContext\)/);
  assert.match(source, /preset:\s*threadActivityRenderPreset/);
});

test('activity inline diff removes the shared diff frame radius without affecting other diff viewers', async () => {
  const source = await readFile(sourcePath, 'utf8');

  assert.match(
    source,
    /<CodeDiffViewer[\s\S]*showHeader=\{false\}[\s\S]*frameRadius=\{0\}/,
  );
});

test('activity inline diff hides code line numbers across both activity render paths', async () => {
  const source = await readFile(sourcePath, 'utf8');

  assert.match(
    source,
    /<CodeDiffViewer[\s\S]*showLanguage=\{false\}[\s\S]*showLineNumbers=\{false\}[\s\S]*frameRadius=\{0\}/,
  );
  assert.match(
    source,
    /<CodeDiffViewer[\s\S]*filename=\{getInlineFilePath\(thread\) \?\? 'inline-comment\.ts'\}[\s\S]*showLineNumbers=\{false\}[\s\S]*viewType="split"/,
  );
});
