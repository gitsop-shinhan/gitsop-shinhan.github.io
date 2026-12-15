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

test('timeline layout separates fixed sidebar column from right-only horizontal scroll area', () => {
  assert.match(tsx, /const timelineGridWidth = Math\.max\(naturalTimelineGridWidth, timelineScrollMetrics\.viewportWidth\);/);
  assert.match(tsx, /const timelineDayWidth = timelineTotalDays > 0 \? timelineGridWidth \/ timelineTotalDays : baseTimelineDayWidth;/);
  assert.match(tsx, /const timelineTableWidth = timelineGridWidth;/);
  assert.doesNotMatch(tsx, /const handleTimelineScrollerWheelCapture = useCallback\(/);
  assert.match(tsx, /className=\{`\$\{styles\.timelineSplitBody\} \$\{/);
  assert.match(tsx, /className=\{styles\.timelineSidebarPane\}/);
  assert.match(tsx, /<div\s+ref=\{timelineScrollerRef\}[\s\S]*?className=\{styles\.timelineScroller\}[\s\S]*?>/);

  const scrollerBlock = tsx.match(
    /<div\s+ref=\{timelineScrollerRef\}[\s\S]*?className=\{styles\.timelineScroller\}[\s\S]*?>[\s\S]*?<\/DndContext>\s*<\/div>/,
  )?.[0] ?? '';

  assert.match(scrollerBlock, /className=\{styles\.timelineHeaderMain\}/);
  assert.doesNotMatch(scrollerBlock, /styles\.timelineHeaderSidebar/);
  assert.doesNotMatch(scrollerBlock, /styles\.timelineSidebarRow/);
});
