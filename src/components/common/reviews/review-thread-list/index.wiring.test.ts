import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const sourcePath = fileURLToPath(new URL('./index.tsx', import.meta.url));

test('review-thread-list is driven by the new activity layout contract', async () => {
  const source = await readFile(sourcePath, 'utf8');

  assert.match(source, /\bresolveActivityRenderLayout\b/);
  assert.match(source, /\bresolveActivitySystemNodeAssetType\b/);
  assert.doesNotMatch(source, /\bresolveActivityCase\b/);
  assert.doesNotMatch(source, /\bresolveActivityStructuredCardKind\b/);
  assert.doesNotMatch(source, /\bresolveActivityRenderType\s*\(/);
  assert.doesNotMatch(source, /\bDEFAULT_ACTIVITY_LAYOUT\b/);
  assert.match(source, /mode === 'activity' && !activityLayoutForRow[\s\S]*?return null;/);
  assert.match(source, /\bstructuredCardKind\b/);
});
