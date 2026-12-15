import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const milestoneBrowserScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/index.tsx'),
  'utf8',
);

const milestoneBrowserScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css'),
  'utf8',
);

const milestoneDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-detail-screen/index.tsx'),
  'utf8',
);

const milestoneFormScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-form-screen/index.tsx'),
  'utf8',
);

const milestoneTicketDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-ticket-detail-screen/index.tsx'),
  'utf8',
);

const milestoneTicketFormScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-ticket-form-screen/index.tsx'),
  'utf8',
);

test('milestone browser screen uses the shared 1604 fixed-width shell', () => {
  assert.match(milestoneBrowserScreenSource, /content-1604-fixed/);
  assert.doesNotMatch(milestoneBrowserScreenSource, /content-1064-fixed/);
});

test('milestone browser timeline filters use dropdowns without dedicated width classes', () => {
  assert.match(milestoneBrowserScreenSource, /selectedKeys:\s*\[data\.timeline\.selectedStatus\]/);
  assert.match(milestoneBrowserScreenSource, /selectedKeys:\s*\[data\.timeline\.selectedScale\]/);
  assert.match(milestoneBrowserScreenSource, /actions\.onChangeTimelineStatus\(String\(key\)\)/);
  assert.match(milestoneBrowserScreenSource, /actions\.onChangeTimelineScale\(String\(key\)\s+as never\)/);
  assert.doesNotMatch(milestoneBrowserScreenSource, /className=\{styles\.timelineStatusSelect\}/);
  assert.doesNotMatch(milestoneBrowserScreenSource, /className=\{styles\.timelineScaleSelect\}/);
  assert.doesNotMatch(milestoneBrowserScreenCssSource, /\.timelineStatusSelect\s*\{/);
  assert.doesNotMatch(milestoneBrowserScreenCssSource, /\.timelineScaleSelect\s*\{/);
});

test('milestone detail screen uses the shared 1604 fixed-width shell', () => {
  assert.match(milestoneDetailScreenSource, /content-1604-fixed/);
  assert.doesNotMatch(milestoneDetailScreenSource, /content-1064-fixed/);
});

test('milestone form screen uses the shared 1604 fixed-width shell', () => {
  assert.match(milestoneFormScreenSource, /content-1604-fixed/);
  assert.doesNotMatch(milestoneFormScreenSource, /content-1064-fixed/);
});

test('milestone ticket detail screen uses the shared 1064 fixed-width shell', () => {
  assert.match(milestoneTicketDetailScreenSource, /content-1064-fixed/);
  assert.doesNotMatch(milestoneTicketDetailScreenSource, /content-1604-fixed/);
});

test('milestone ticket form screen uses the shared 1064 fixed-width shell', () => {
  assert.match(milestoneTicketFormScreenSource, /content-1064-fixed/);
  assert.doesNotMatch(milestoneTicketFormScreenSource, /content-1604-fixed/);
});
