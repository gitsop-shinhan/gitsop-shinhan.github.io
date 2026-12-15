import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_components/ProjectMilestoneBrowserPageContent.tsx',
  ),
  'utf8',
);

test('milestone browser content uses the normal timeline flow without debug mode branches', () => {
  assert.doesNotMatch(pageContentSource, /resolveProjectMilestoneBrowserMode/);
  assert.doesNotMatch(pageContentSource, /debugMode/);
  assert.doesNotMatch(pageContentSource, /browserMode/);
  assert.doesNotMatch(pageContentSource, /selectedViewModeForRender/);
  assert.doesNotMatch(pageContentSource, /timelineBuildErrorMessage/);
  assert.match(pageContentSource, /const timelineHeader = useMemo\([\s\S]*?buildMilestoneTimelineHeaderFromRange\(\s*timelineScale,\s*expandedStartDate,\s*expandedEndDate,\s*now,/);
  assert.match(pageContentSource, /const timelineRows = useMemo\(\(\) => \{/);
  assert.match(pageContentSource, /selectedViewMode,/);
  assert.match(pageContentSource, /viewModeOptions:\s*\[/);
});

test('milestone browser uses demo data without recording project history', () => {
  assert.match(pageContentSource, /useSearchParams/);
  assert.doesNotMatch(pageContentSource, /listRecentProjectHistory/);
  assert.doesNotMatch(pageContentSource, /touchRecentProjectHistory/);
  assert.match(pageContentSource, /messageApi\.warning/);
  assert.match(pageContentSource, /blockedInvalidProjectIdsRef/);
  assert.match(pageContentSource, /lastStableProjectIdRef/);
  assert.match(
    pageContentSource,
    /const queryProjectId = searchParams\.get\('projectId'\)\?\.trim\(\)\s*\|\|\s*searchParams\.get\('selectedProjectKey'\)\?\.trim\(\)\s*\|\|\s*''/,
  );
  assert.doesNotMatch(pageContentSource, /approvedProjects\[0\]\?\.pmsId/);
  assert.doesNotMatch(pageContentSource, /setSelectedProjectId\(approvedProjects\[0\]/);
});
