import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/stories/projects/ProjectMilestoneBrowserScreen.stories.tsx',
  ),
  'utf8',
);

test('milestone browser story renders inside ThemeOverrideProvider for token-aware components', () => {
  assert.match(source, /ThemeOverrideProvider/);
  assert.match(source, /ProjectMilestoneBrowserStoryShell/);
});
