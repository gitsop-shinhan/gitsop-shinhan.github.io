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

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_components/ProjectMilestoneBrowserPageContent.tsx',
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

test('milestone timeline screen wires drag gestures to milestone date updates', () => {
  assert.match(actionsSource, /onMoveTimelineMilestone:\s*\(milestoneId: string, startDate: string, endDate: string\)/);
  assert.match(tsx, /type TimelineMilestoneDragPayload = \{/);
  assert.match(tsx, /type TimelineMilestoneResizeStartPayload = \{/);
  assert.match(tsx, /type TimelineMilestoneResizeEndPayload = \{/);
  assert.match(tsx, /startDate: row\.startDate,/);
  assert.match(tsx, /endDate: row\.endDate,/);
  assert.match(tsx, /const activeDragId = String\(event\.active\.id\);/);
  assert.match(tsx, /activeDragId\.startsWith\(TIMELINE_MILESTONE_RESIZE_START_PREFIX\)/);
  assert.match(tsx, /activeDragId\.startsWith\(TIMELINE_MILESTONE_RESIZE_END_PREFIX\)/);
  assert.match(tsx, /activeDragId\.startsWith\(TIMELINE_MILESTONE_DRAG_PREFIX\)/);
  assert.match(tsx, /resolveMilestoneResizePreview\(/);
  assert.match(tsx, /const milestoneResizeStartPayload = resolveTimelineMilestoneResizeStartPayload\(event\.active\.data\.current\);/);
  assert.match(tsx, /resizeMilestoneTimelineStartDate\(/);
  assert.match(tsx, /const milestoneResizePayload = resolveTimelineMilestoneResizeEndPayload\(event\.active\.data\.current\);/);
  assert.match(tsx, /resizeMilestoneTimelineEndDate\(/);
  assert.match(
    tsx,
    /<div[\s\S]*?className=\{styles\.timelineBarContentShell\}[\s\S]*?<button[\s\S]*?onClick=\{\(\) => \{[\s\S]*?onSelectMilestone\(row\.milestoneId\);[\s\S]*?\}\}/,
  );
  assert.match(
    tsx,
    /<span[\s\S]*?className=\{styles\.timelineMilestoneResizeStartHandle\}[\s\S]*?\{\.\.\.\(isMilestoneDraggable \? milestoneResizeStartListeners : \{\}\)\}/,
  );
  assert.match(
    tsx,
    /<span[\s\S]*?className=\{styles\.timelineMilestoneResizeHandle\}[\s\S]*?\{\.\.\.\(isMilestoneDraggable \? milestoneResizeListeners : \{\}\)\}/,
  );
  assert.match(
    tsx,
    /const TIMELINE_MILESTONE_MOVE_HOLD_DELAY_MS = 180;/,
  );
  assert.match(
    tsx,
    /const TIMELINE_MILESTONE_MOVE_HOLD_TOLERANCE_PX = 6;/,
  );
  assert.match(
    tsx,
    /const TIMELINE_MILESTONE_RESIZE_EDGE_PX = 6;/,
  );
  assert.match(
    tsx,
    /const handleMilestoneMovePointerDown = useCallback\(\(event: ReactPointerEvent<HTMLSpanElement>\) => \{/,
  );
  assert.match(tsx, /skipMilestoneClickRef\.current = true;/);
  assert.match(tsx, /onCommitMilestoneMove\(\{/);
  assert.match(tsx, /const dayOffset = getMilestoneTimelineDayOffset\(/);
  assert.match(
    tsx,
    /const milestoneMoveHandleStyle = \{[\s\S]*left: `\$\{TIMELINE_MILESTONE_RESIZE_EDGE_PX\}px`,[\s\S]*right: `\$\{TIMELINE_MILESTONE_RESIZE_EDGE_PX\}px`,[\s\S]*\} satisfies CSSProperties;/,
  );
  assert.match(
    tsx,
    /className=\{milestoneMoveHandleClassName\}[\s\S]*?style=\{milestoneMoveHandleStyle\}[\s\S]*?onPointerDown=\{handleMilestoneMovePointerDown\}/,
  );
  assert.match(
    tsx,
    /const milestoneResizeStartHandleLeftPx = durationLeftPx \+ milestoneInteractiveOffsetPx;/,
  );
  assert.match(
    tsx,
    /const milestoneResizeHandleLeftPx = Math\.max\([\s\S]*?durationLeftPx \+ durationWidthPx - TIMELINE_MILESTONE_RESIZE_EDGE_PX \+ milestoneInteractiveOffsetPx,[\s\S]*?\);/,
  );
  assert.match(
    tsx,
    /const milestoneResizeStartHandleStyle = \{[\s\S]*?left: `\$\{milestoneResizeStartHandleLeftPx\}px`,[\s\S]*?\} satisfies CSSProperties;/,
  );
  assert.match(
    tsx,
    /const milestoneResizeHandleStyle = \{[\s\S]*?left: `\$\{milestoneResizeHandleLeftPx\}px`,[\s\S]*?right: 'auto',[\s\S]*?\} satisfies CSSProperties;/,
  );
  assert.doesNotMatch(
    tsx,
    /<div[^>]*className=\{styles\.timelineBarContentShell\}[^>]*\{\.\.\.\(isMilestoneDraggable \? (attributes|listeners) : \{\}\)\}/,
  );
  assert.match(
    tsx,
    /<button[\s\S]*?className=\{`\$\{styles\.timelineBarContent\} \$\{styles\.timelineMilestoneBar\}[\s\S]*?onClick=\{\(\) => \{[\s\S]*?onSelectMilestone\(row\.milestoneId\);[\s\S]*?\}\}/,
  );
  assert.doesNotMatch(
    tsx,
    /<button[^>]*\{\.\.\.\(isMilestoneDraggable \? (attributes|listeners) : \{\}\)\}/,
  );
  assert.doesNotMatch(
    tsx,
    /<button[^>]*ref=\{isMilestoneDraggable \? setDraggableNodeRef : undefined\}/,
  );
  assert.match(tsx, /const milestonePayload = resolveTimelineMilestoneDragPayload\(event\.active\.data\.current\);/);
  assert.match(tsx, /actions\.onMoveTimelineMilestone\(milestonePayload\.milestoneId, nextRange\.startDate, nextRange\.endDate\)/);
  assert.match(
    tsx,
    /const handleCommitMilestoneMove = useCallback\(\(payload: \{/,
  );
  assert.match(
    tsx,
    /actions\.onMoveTimelineMilestone\([\s\S]*?milestoneResizeStartPayload\.milestoneId,[\s\S]*?milestoneResizeStartRange\.startDate,[\s\S]*?milestoneResizeStartRange\.endDate,[\s\S]*?\)/,
  );
  assert.match(
    tsx,
    /actions\.onMoveTimelineMilestone\([\s\S]*?milestoneResizePayload\.milestoneId,[\s\S]*?milestoneResizeRange\.startDate,[\s\S]*?milestoneResizeRange\.endDate,[\s\S]*?\)/,
  );
  assert.match(pageActionsSource, /await updatePmsProjectMilestone\(\{/);
  assert.match(css, /\.timelineBarContentShell\s*\{[\s\S]*transform:\s*translateY\(-50%\);/);
  assert.match(css, /\.timelineMilestoneBar\s*\{[\s\S]*cursor:\s*default;/);
  assert.match(css, /\.timelineMilestoneMoveHandleArmed\s*\{[\s\S]*cursor:\s*grabbing;/);
  assert.match(css, /\.timelineMilestoneMoveHandleDragging\s*\{[\s\S]*cursor:\s*grabbing;/);
  assert.match(css, /\.timelineMilestoneResizeStartHandle\s*\{[\s\S]*cursor:\s*ew-resize;/);
  assert.match(css, /\.timelineMilestoneResizeStartHandle\s*\{[\s\S]*left:\s*0;/);
  assert.match(css, /\.timelineMilestoneResizeHandle\s*\{[\s\S]*cursor:\s*ew-resize;/);
  assert.match(css, /\.timelineMilestoneResizeHandle\s*\{[\s\S]*right:\s*0;/);
  assert.doesNotMatch(css, /\.timelineMilestoneMoveHandle\s*\{[^}]*left:\s*\d+px;/);
  assert.doesNotMatch(css, /\.timelineMilestoneMoveHandle\s*\{[^}]*right:\s*\d+px;/);
  assert.doesNotMatch(css, /\.timelineMilestoneResizeStartHandle\s*\{[^}]*width:\s*\d+px;/);
  assert.doesNotMatch(css, /\.timelineMilestoneResizeHandle\s*\{[^}]*width:\s*\d+px;/);
  assert.doesNotMatch(css, /\.timelineMilestoneResizeStartHandle\s*\{[^}]*transform:\s*translateX\(-50%\);/);
  assert.doesNotMatch(css, /\.timelineMilestoneResizeHandle\s*\{[^}]*transform:\s*translateX\(50%\);/);
  assert.doesNotMatch(css, /\.timelineMilestoneBarHandle\s*\{/);
});

test('milestone timeline screen reuses the single-token search builder flow', () => {
  assert.match(actionsSource, /onSearchTimeline:\s*\(criteria: ProjectMilestoneListSearchCriteria\)/);
  assert.doesNotMatch(actionsSource, /onChangeTimelineKeyword/);
  assert.match(
    tsx,
    /<ProjectMilestoneListSearchBuilder[\s\S]*?placeholder=\{data\.timeline\.searchPlaceholder\}[\s\S]*?criteria=\{data\.timeline\.searchCriteria\}[\s\S]*?suggestions=\{data\.listSearchSuggestions\}[\s\S]*?onSubmit=\{\(criteria\) => \{[\s\S]*?actions\.onSearchTimeline\(criteria\)/,
  );
  assert.doesNotMatch(tsx, /value=\{data\.timeline\.searchKeyword\}/);
  assert.match(pageActionsSource, /setTimelineSearchCriteria:\s*Dispatch<SetStateAction<ProjectMilestoneListSearchCriteria>>;/);
  assert.match(pageActionsSource, /setTimelineSearchCriteria\(\{\}\);/);
  assert.match(pageActionsSource, /onSearchTimeline:\s*async \(criteria\) => \{\s*setTimelineSearchCriteria\(criteria\);/);
  assert.match(pageContentSource, /const \[timelineSearchCriteria, setTimelineSearchCriteria\] = useState<ProjectMilestoneListSearchCriteria>\(\{\}\);/);
  assert.match(pageContentSource, /return matchesMilestoneListSearchCriteria\(summary, timelineSearchCriteria\);/);
  assert.match(pageContentSource, /searchCriteria: timelineSearchCriteria,/);
});
