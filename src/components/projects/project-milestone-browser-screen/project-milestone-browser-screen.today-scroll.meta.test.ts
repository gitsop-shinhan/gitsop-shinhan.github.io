import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/index.tsx',
  ),
  'utf8',
);

test('timeline today button marks a pending scroll before resetting the window', () => {
  assert.match(tsx, /const \[isTodayScrollPending, setIsTodayScrollPending\] = useState\(false\);/);
  assert.match(
    tsx,
    /onClick=\{\(\) => \{[\s\S]*setIsTodayScrollPending\(true\);[\s\S]*void runAction\(\(\) => actions\.onResetTimeline\(\)\);[\s\S]*\}\}/,
  );
});

test('timeline applies pending today scroll by centering the today line in the viewport', () => {
  assert.match(tsx, /if \(!isTodayScrollPending\) \{\s*return;\s*\}/);
  assert.match(tsx, /const centeredTodayLeft = todayLineLeft - \(scroller\.clientWidth \/ 2\);/);
  assert.match(tsx, /const targetLeft = Math\.min\(maxScrollLeft, Math\.max\(0, centeredTodayLeft\)\);/);
  assert.match(tsx, /scroller\.scrollTo\(\{ left: targetLeft \}\);/);
  assert.match(tsx, /setIsTodayScrollPending\(false\);/);
});

test('timeline triggers an initial today scroll when the timeline view first mounts', () => {
  assert.match(tsx, /const hasInitialTodayScrollTriggeredRef = useRef\(false\);/);
  assert.match(
    tsx,
    /if \(data\.selectedViewMode !== 'timeline' \|\| hasInitialTodayScrollTriggeredRef\.current\) \{\s*return;\s*\}/,
  );
  assert.match(tsx, /hasInitialTodayScrollTriggeredRef\.current = true;/);
  assert.match(tsx, /setIsTodayScrollPending\(true\);/);
});
