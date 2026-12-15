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

test('timeline row alignment uses measured offset between sidebar/body rows', () => {
  assert.match(tsx, /const timelineSidebarRowsRef = useRef<HTMLDivElement \| null>\(null\);/);
  assert.match(tsx, /const timelineBodyRef = useRef<HTMLDivElement \| null>\(null\);/);
  assert.match(tsx, /const \[timelineSidebarRowsOffsetPx, setTimelineSidebarRowsOffsetPx\] = useState\(0\);/);

  assert.match(tsx, /const syncTimelineRowAlignment = useCallback\(\(\) => \{/);
  assert.match(tsx, /styles\.timelineSidebarRow/);
  assert.match(tsx, /styles\.timelineBodyRow/);
  assert.match(tsx, /setTimelineSidebarRowsOffsetPx\(\(previous\) => \{/);

  assert.match(tsx, /ref=\{timelineSidebarRowsRef\}/);
  assert.match(tsx, /ref=\{timelineBodyRef\}/);
  assert.match(tsx, /transform: `translateY\(\$\{timelineSidebarRowsOffsetPx\}px\)`/);
});
