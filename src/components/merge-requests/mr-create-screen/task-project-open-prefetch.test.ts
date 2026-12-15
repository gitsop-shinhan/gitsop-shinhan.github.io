import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

test('MR create preloads approved PMS projects when opening the ticket selector', () => {
  const preloadEffectBlock = source.match(
    /useEffect\(\(\) => \{[\s\S]*?onSearchTaskProjects\(''\)[\s\S]*?\}, \[actions\.onSearchTaskProjects, activeTaskProjectId, taskSearchText, taskSelectOpen\]\);/,
  )?.[0] ?? '';

  assert.match(preloadEffectBlock, /if \(!taskSelectOpen\) \{/);
  assert.match(preloadEffectBlock, /if \(typeof activeTaskProjectId === 'number'\) \{/);
  assert.match(preloadEffectBlock, /if \(taskSearchText\.trim\(\)\.length > 0\) \{/);
  assert.match(preloadEffectBlock, /setIsTaskSearchLoading\(true\);/);
  assert.match(preloadEffectBlock, /onSearchTaskProjects\(''\)/);
  assert.match(preloadEffectBlock, /setSearchedTaskProjectOptions\(/);
});
