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

test('timeline toolbar keeps navigation buttons without rendering a standalone period label text block', () => {
  const periodGroupBlock = tsx.match(
    /<div className=\{styles\.timelinePeriodGroup\}>[\s\S]*?<\/div>/,
  )?.[0] ?? '';

  assert.match(
    periodGroupBlock,
    /<Button[\s\S]*?color='default'[\s\S]*?variant='outlined'[\s\S]*?icon=\{<LeftOutlined \/>\}/,
  );
  assert.doesNotMatch(
    periodGroupBlock,
    /<Button[\s\S]*?color='default'[\s\S]*?variant='outlined'[\s\S]*?shape='circle'[\s\S]*?icon=\{<LeftOutlined \/>\}/,
  );
  assert.match(
    periodGroupBlock,
    /<Button[\s\S]*?color='default'[\s\S]*?variant='outlined'[\s\S]*?icon=\{<RightOutlined \/>\}/,
  );
  assert.doesNotMatch(
    periodGroupBlock,
    /<Button[\s\S]*?color='default'[\s\S]*?variant='outlined'[\s\S]*?shape='circle'[\s\S]*?icon=\{<RightOutlined \/>\}/,
  );
  assert.doesNotMatch(periodGroupBlock, /styles\.timelinePeriodLabel/);
});

test('timeline card top row does not draw a full-width divider between the sidebar title and search area', () => {
  const topRowBlock = css.match(/\.timelineCardTopRow\s*\{[^}]+\}/)?.[0] ?? '';
  const cardBlock = css.match(/\.timelineCard\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(topRowBlock, /border-bottom:/);
  assert.doesNotMatch(cardBlock, /background:/);
  assert.doesNotMatch(cardBlock, /border:\s/);
  assert.match(cardBlock, /border-top:\s*1px solid var\(--milestone-border-color\);/);
  assert.match(cardBlock, /border-top-right-radius:\s*0;/);
});

test('timeline toolbar header keeps its own bottom divider above the month labels', () => {
  const toolbarHeaderBlock = css.match(/\.timelineToolbarHeader\s*\{[^}]+\}/)?.[0] ?? '';
  const sidebarHeaderInnerBlock = css.match(/\.timelineHeaderSidebarInner\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(toolbarHeaderBlock, /border-bottom:/);
  assert.match(toolbarHeaderBlock, /var\(--milestone-toolbar-padding-inline-end\)/);
  assert.match(toolbarHeaderBlock, /var\(--milestone-toolbar-padding-inline-start\)/);
  assert.match(toolbarHeaderBlock, /min-height:\s*var\(--milestone-toolbar-height\);/);
  assert.doesNotMatch(toolbarHeaderBlock, /background:\s*var\(--milestone-panel-bg\)/);
  assert.match(sidebarHeaderInnerBlock, /display:\s*flex;/);
  assert.match(sidebarHeaderInnerBlock, /align-items:\s*center;/);
  assert.match(sidebarHeaderInnerBlock, /min-height:\s*72px;/);
});

test('timeline date header removes inner divider lines while preserving the header-to-body separator', () => {
  const headerBlock = css.match(/\.timelineHeader\s*\{[^}]+\}/)?.[0] ?? '';
  const headerGroupsBlock = css.match(/\.timelineHeaderGroups\s*\{[^}]+\}/)?.[0] ?? '';
  const headerGroupBlock = css.match(/\.timelineHeaderGroup\s*\{[^}]+\}/)?.[0] ?? '';
  const headerCellBlock = css.match(/\.timelineHeaderCell\s*\{[^}]+\}/)?.[0] ?? '';
  const monthWeekDividerBlock = css.match(/\.timelineHeaderCellMonthWeekDivider\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(headerBlock, /border-bottom:/);
  assert.doesNotMatch(headerGroupsBlock, /border-bottom:/);
  assert.doesNotMatch(headerGroupBlock, /border-right:/);
  assert.doesNotMatch(headerCellBlock, /border-right:/);
  assert.doesNotMatch(monthWeekDividerBlock, /border-right:/);
});

test('timeline date header uses the dedicated fill secondary background token', () => {
  const headerBlock = css.match(/\.timelineHeader\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(headerBlock, /background:\s*var\(--milestone-header-bg\);/);
  assert.match(tsx, /'--milestone-header-bg': token\.colorFillSecondary,/);
});

test('timeline sidebar width stays compact enough for the tighter figma left panel', () => {
  assert.match(tsx, /const timelineSidebarWidth = isTimelineSidebarCollapsed \? 0 : 320;/);
});

test('timeline toolbar uses dropdown menus for status and scale without per-control style classes', () => {
  const toolbarBlock = css.match(/\.timelineToolbar\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(toolbarBlock, /gap:\s*8px;/);
  assert.match(tsx, /selectedKeys:\s*\[data\.timeline\.selectedStatus\]/);
  assert.match(tsx, /selectedKeys:\s*\[data\.timeline\.selectedScale\]/);
  assert.match(tsx, /actions\.onChangeTimelineStatus\(String\(key\)\)/);
  assert.match(tsx, /actions\.onChangeTimelineScale\(String\(key\)\s+as never\)/);
  assert.match(
    tsx,
    /<Button[\s\S]*?color='primary'[\s\S]*?variant='outlined'[\s\S]*?\{\s*data\.timeline\.todayButtonLabel\s*\}/,
  );
  assert.doesNotMatch(tsx, /className=\{styles\.timelineStatusSelect\}/);
  assert.doesNotMatch(tsx, /className=\{styles\.timelineScaleSelect\}/);
  assert.doesNotMatch(tsx, /className=\{styles\.timelineTodayButton\}/);
  assert.doesNotMatch(css, /\.timelineStatusSelect\s*\{/);
  assert.doesNotMatch(css, /\.timelineScaleSelect\s*\{/);
  assert.doesNotMatch(css, /\.timelineTodayButton/);
});

test('project selector shows a placeholder text while keeping dropdown options project-only', () => {
  const topSectionMainBlock = tsx.match(
    /<div className=\{styles\.topSectionMain\}>[\s\S]*?<\/div>/,
  )?.[0] ?? '';

  assert.match(
    topSectionMainBlock,
    /<Select[\s\S]*?options=\{data\.projectOptions\}[\s\S]*?placeholder=\{tMilestoneForm\('placeholders\.project'\)\}/,
  );
});
