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

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('timeline milestone progress track and today indicator both expose hover tooltips', () => {
  assert.match(tsx, /Tooltip,/);
  assert.match(tsx, /useLocale/);
  assert.match(tsx, /formatMilestoneTimelineRangeLabel/);
  assert.match(tsx, /formatMilestoneTimelineTodayLabel/);
  assert.match(
    tsx,
    /const \[milestoneTooltipPointer, setMilestoneTooltipPointer\] = useState<MilestoneTooltipPointer \| null>\(null\);/,
  );
  assert.match(
    tsx,
    /const handleMilestoneBarPointerMove = useCallback\(\(event: ReactPointerEvent<HTMLButtonElement>\) => \{/,
  );
  assert.match(
    tsx,
    /const handleMilestoneBarPointerEnter = useCallback\(\(event: ReactPointerEvent<HTMLButtonElement>\) => \{/,
  );
  assert.match(
    tsx,
    /const progressTrackRect = milestoneProgressTrackRef\.current\?\.getBoundingClientRect\(\);/,
  );
  assert.match(
    tsx,
    /const isPointerOverProgressTrack = \([\s\S]*?event\.clientX >= progressTrackRect\.left[\s\S]*?event\.clientX <= progressTrackRect\.right[\s\S]*?event\.clientY >= progressTrackRect\.top[\s\S]*?event\.clientY <= progressTrackRect\.bottom[\s\S]*?\);/,
  );
  assert.match(
    tsx,
    /const isMilestoneTimelineAdjusting = \([\s\S]*?isMilestoneMovePressing[\s\S]*?\|\| isMilestoneMoveArmed[\s\S]*?\|\| isMilestoneMoveDragging[\s\S]*?\|\| Boolean\(milestoneResizeStartTransform\)[\s\S]*?\|\| Boolean\(milestoneResizeTransform\)[\s\S]*?\);/,
  );
  assert.match(
    tsx,
    /useEffect\(\(\) => \{[\s\S]*?if \(!isMilestoneTimelineAdjusting\) \{[\s\S]*?return;[\s\S]*?\}[\s\S]*?setMilestoneTooltipPointer\(null\);[\s\S]*?\}, \[isMilestoneTimelineAdjusting\]\);/,
  );
  assert.match(
    tsx,
    /<div className=\{styles\.timelineMilestoneTooltipHost\}>[\s\S]*?<Tooltip[\s\S]*?title=\{milestoneTooltipTitle\}[\s\S]*?placement='top'[\s\S]*?open=\{[\s\S]*?Boolean\(milestoneTooltipTitle\)[\s\S]*?&& Boolean\(milestoneTooltipPointer\)[\s\S]*?&& !isMilestoneTimelineAdjusting[\s\S]*?\}[\s\S]*?>[\s\S]*?<span[\s\S]*?className=\{styles\.timelineMilestoneTooltipAnchor\}[\s\S]*?style=\{milestoneTooltipAnchorStyle\}/,
  );
  assert.match(
    tsx,
    /<button[\s\S]*?onPointerEnter=\{handleMilestoneBarPointerEnter\}[\s\S]*?onPointerMove=\{handleMilestoneBarPointerMove\}[\s\S]*?onPointerLeave=\{handleMilestoneBarPointerLeave\}/,
  );
  assert.match(
    tsx,
    /<span[\s\S]*?ref=\{milestoneProgressTrackRef\}[\s\S]*?className=\{styles\.timelineMilestoneProgressTrack\}/,
  );
  assert.match(
    tsx,
    /<Tooltip title=\{todayTooltipTitle\}[\s\S]*?<span[\s\S]*?className=\{styles\.timelineTodayLineHitArea\}/,
  );
  assert.match(
    tsx,
    /<div ref=\{timelineBodyRef\} className=\{styles\.timelineBody\}>[\s\S]*?<span[\s\S]*?className=\{styles\.timelineTodayLineHitArea\}[\s\S]*?aria-hidden/,
  );
  assert.match(
    tsx,
    /cell\.label \? <span className=\{\[\s*styles\.timelineHeaderCellLabel,[\s\S]*?cell\.isToday \? styles\.timelineHeaderCellTodayLabel : '',[\s\S]*?\]\.filter\(Boolean\)\.join\(' '\)\}>\{cell\.label\}<\/span> : null/,
  );
  assert.match(css, /\.timelineMilestoneTooltipHost\s*\{/);
  assert.match(css, /\.timelineMilestoneTooltipAnchor\s*\{/);
  assert.match(css, /\.timelineTodayLineHitArea\s*\{/);
  assert.match(
    css,
    /\.timelineTodayLine::before\s*\{[\s\S]*?content:\s*'';[\s\S]*?border-radius:\s*999px;/,
  );
  assert.match(css, /\.timelineHeaderCellLabel\s*\{/);
  assert.match(css, /\.timelineHeaderCellTodayLabel\s*\{/);
});
