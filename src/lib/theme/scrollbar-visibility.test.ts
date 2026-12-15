import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const readCss = (relativePath: string) =>
  readFileSync(join(process.cwd(), relativePath), 'utf8');

const extractBlock = (css: string, pattern: RegExp) => css.match(pattern)?.[0] ?? '';

const generalScrollTargets = [
  {
    file: 'src/components/common/table-filter-dropdown/index.module.css',
    blockPattern: /\.optionList\s*\{[^}]+\}/,
    scrollbarPattern: /\.optionList::-webkit-scrollbar\s*\{[^}]*display:\s*none;[^}]*}/,
  },
  {
    file: 'src/components/common/notice-preview-content/notice-preview-content.module.css',
    blockPattern: /\.previewBody\s*\{[^}]+\}/,
    scrollbarPattern: /\.previewBody::-webkit-scrollbar\s*\{[^}]*display:\s*none;[^}]*}/,
  },
  {
    file: 'src/components/dashboard/dashboard-personal-panel/dashboard-notice-board-modal.module.css',
    blockPattern: /\.list\s*\{[^}]+\}/,
    scrollbarPattern: /\.list::-webkit-scrollbar\s*\{[^}]*display:\s*none;[^}]*}/,
  },
  {
    file: 'src/components/dashboard/dashboard-activity-thread-panel/dashboard-activity-thread-panel.module.css',
    blockPattern: /\.panel\s*\{[^}]+\}/,
    scrollbarPattern: /\.panel::-webkit-scrollbar\s*\{[^}]*display:\s*none;[^}]*}/,
  },
  {
    file: 'src/components/pipelines/pipeline-datail-screen/pipeline-datail-screen.module.css',
    blockPattern: /\.panelContent\s*\{[^}]+\}/,
    scrollbarPattern: /\.panelContent::-webkit-scrollbar\s*\{[^}]*display:\s*none;[^}]*}/,
  },
  {
    file: 'src/components/projects/project-task-create-screen/project-task-create-screen.module.css',
    blockPattern: /\.contentAreaDrawer\s*\{[^}]+\}/,
    scrollbarPattern: /\.contentAreaDrawer::-webkit-scrollbar\s*\{[^}]*display:\s*none;[^}]*}/,
  },
  {
    file: 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/_components/ContentsHeader.module.css',
    blockPattern: /\.dropdownOverlay :global\(\.ant-dropdown-menu\)\s*\{[^}]+\}/,
    scrollbarPattern: /\.dropdownOverlay :global\(\.ant-dropdown-menu::-webkit-scrollbar\)\s*\{[^}]*display:\s*none;[^}]*}/,
  },
] as const;

const retainedInternalScrollTargets = [
  {
    file: 'src/components/pipelines/pipeline-job-log-screen/pipeline-job-log-screen.module.css',
    blockPattern: /\.logViewport\s*\{[^}]+\}/,
    scrollbarPattern: /\.logViewport::-webkit-scrollbar\s*\{/,
  },
  {
    file: 'src/components/pipelines/pipeline-job-log-screen/pipeline-job-log-screen.module.css',
    blockPattern: /\.metaPanel\s*\{[^}]+\}/,
    scrollbarPattern: /\.metaPanel::-webkit-scrollbar\s*\{/,
  },
  {
    file: 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.module.css',
    blockPattern: /\.codePane\s*\{[^}]+\}/,
    scrollbarPattern: /\.codePane::-webkit-scrollbar\s*\{/,
  },
  {
    file: 'src/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css',
    blockPattern: /\.tableWrap\s*\{[^}]+\}/,
    scrollbarPattern: /\.tableWrap::-webkit-scrollbar\s*\{/,
  },
] as const;

test('hides scrollbars for general panels drawers and dropdowns that scroll vertically', () => {
  for (const target of generalScrollTargets) {
    const css = readCss(target.file);
    const block = extractBlock(css, target.blockPattern);

    assert.notEqual(block, '', `expected to find target block in ${target.file}`);
    assert.match(block, /scrollbar-width:\s*none;/, `${target.file} should hide Firefox scrollbars`);
    assert.match(css, target.scrollbarPattern, `${target.file} should hide WebKit scrollbars`);
  }
});

test('keeps scrollbars visible for core internal browsing surfaces', () => {
  for (const target of retainedInternalScrollTargets) {
    const css = readCss(target.file);
    const block = extractBlock(css, target.blockPattern);

    assert.notEqual(block, '', `expected to find retained block in ${target.file}`);
    assert.doesNotMatch(block, /scrollbar-width:\s*none;/, `${target.file} should keep Firefox scrollbars`);
    assert.doesNotMatch(css, target.scrollbarPattern, `${target.file} should keep WebKit scrollbars`);
  }
});
