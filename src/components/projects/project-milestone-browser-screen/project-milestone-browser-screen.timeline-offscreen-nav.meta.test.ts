import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/actions.ts',
  ),
  'utf8',
);

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/index.tsx',
  ),
  'utf8',
);

const pageActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_actions/project-milestone-browser.actions.ts',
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

const offscreenStateSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/timeline-offscreen-state.ts',
  ),
  'utf8',
);

test('timeline offscreen navigation wires date jump action and edge buttons', () => {
  assert.match(actionsSource, /onJumpTimelineToDate:\s*\(targetDate: string\)/);
  assert.match(
    pageActionsSource,
    /onJumpTimelineToDate:\s*async \(targetDate\) => \{[\s\S]*setReferenceDate\(/,
  );
  assert.match(tsx, /onJumpTimelineToDate=\{handleJumpTimelineToDate\}/);
  assert.match(offscreenStateSource, /row\.offscreenDirection/);
  assert.match(tsx, /resolveTimelineOffscreenState/);
  assert.match(tsx, /offscreenState\.offscreenFlag === 1/);
  assert.match(tsx, /offscreenState\.source === 'viewport'/);
  assert.match(tsx, /offscreenState\.source === 'date_window'/);
  assert.match(tsx, /const \[pendingPostJumpReveal, setPendingPostJumpReveal\] = useState<TimelinePostJumpReveal \| undefined>\(undefined\);/);
  assert.match(tsx, /TIMELINE_POST_JUMP_REVEAL_MAX_CHECKS/);
  assert.match(tsx, /TIMELINE_POST_JUMP_REVEAL_CHECK_INTERVAL_MS/);
  assert.match(tsx, /onJumpTimelineToDate\(offscreenState\.anchorDate, \{/);
  assert.match(tsx, /setPendingPostJumpReveal\(\{[\s\S]*?rowKey: context\.rowKey,[\s\S]*?preferredDirection: context\.preferredDirection,/);
  assert.match(tsx, /const targetRow = timelineRowsWithRenderBar\.find\(\(row\) => row\.key === pendingPostJumpReveal\.rowKey\);/);
  assert.match(tsx, /handleRevealTimelineBar\(targetRow, direction\);/);
  assert.match(tsx, /setTimelineScrollMetrics/);
  assert.match(tsx, /addEventListener\('scroll', handleScroll/);
  assert.match(tsx, /onRevealTimelineBar=\{handleRevealTimelineBar\}/);
  assert.match(
    tsx,
    /const renderedBarWidthPx = Math\.max\(\s*row\.renderedBar\.renderedWidthPx,\s*row\.renderedBar\.renderedContentWidthPx,\s*\);/,
  );
  assert.match(tsx, /const maxScrollLeft = Math\.max\(0, scroller\.scrollWidth - scroller\.clientWidth\);/);
  assert.match(tsx, /const clampedTargetLeft = Math\.min\(maxScrollLeft, Math\.max\(0, targetLeft\)\);/);
  assert.match(tsx, /styles\.timelineOffscreenJumpButton/);
  assert.match(tsx, /TIMELINE_OFFSCREEN_JUMP_BUTTON_SIZE_PX/);
  assert.match(tsx, /ArrowLeftOutlined/);
  assert.match(tsx, /ArrowRightOutlined/);
  assert.match(tsx, /t\('timeline\.jumpToLeftItemAriaLabel'/);
  assert.match(tsx, /t\('timeline\.jumpToRightItemAriaLabel'/);
  assert.doesNotMatch(tsx, /offscreenDirection && offscreenAnchorDate && offscreenAriaLabel/);
  assert.match(css, /\.timelineOffscreenJumpButton\s*\{/);
  assert.match(css, /\.timelineOffscreenJumpButtonLeft\s*\{/);
  assert.match(css, /\.timelineOffscreenJumpButtonRight\s*\{/);
});
