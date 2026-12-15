import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx',
  ),
  'utf8',
);

const editableSidebarMatch = tsx.match(
  /const renderEditableSidebar = \(\) => renderSidebarRail\([\s\S]*?\n  \);/,
);

if (!editableSidebarMatch) {
  throw new Error('renderEditableSidebar block not found');
}

const editableSidebar = editableSidebarMatch[0];
const linkedTicketSectionCallCount = (
  editableSidebar.match(/\{renderLinkedTicketSection\(\)\}/g) ?? []
).length;
const ticketFieldLabelCount = (
  editableSidebar.match(/sidebarFieldLabel\}>\{ticketSectionLabel\}/g) ?? []
).length;

test('renderEditableSidebar does not reuse the read-only linked ticket section and renders one editable ticket card', () => {
  assert.equal(linkedTicketSectionCallCount, 0);
  assert.equal(ticketFieldLabelCount, 1);
});

test('renderEditableSidebar exposes the create-screen style single ticket select control for edit mode', () => {
  assert.match(editableSidebar, /options=\{visibleTaskSelectOptions\}/);
  assert.match(editableSidebar, /value=\{selectedIssueOption\}/);
  assert.match(editableSidebar, /onTaskSelectOpenChange/);
  assert.match(editableSidebar, /taskSearchText/);
  assert.match(editableSidebar, /onTaskSearchChange/);
  assert.match(editableSidebar, /onTaskClear/);
  assert.match(editableSidebar, /onTaskSelect\(/);
  assert.match(editableSidebar, /onTaskDeselect\(String\(value\)\);/);
  assert.match(editableSidebar, /labelInValue/);
  assert.match(editableSidebar, /popupRender=\{\(originNode\) => \(/);
  assert.match(editableSidebar, /taskSelectPopupTitle/);
  assert.match(editableSidebar, /selectedTask \?/);
  assert.match(editableSidebar, /renderMilestoneSummaryCard\(resolvedLinkedMilestoneSummary\)/);
  assert.doesNotMatch(editableSidebar, /milestonePlaceholder/);
  assert.doesNotMatch(editableSidebar, /options=\{milestoneOptions\}/);
});

test('renderEditableSidebar keeps project ticket tag labels stable while drilling from project to ticket options', () => {
  assert.match(
    tsx,
    /taskSelectTagLabels:\s*Map<string, string>;/,
  );
  assert.match(editableSidebar, /taskSelectTagLabels\.get\(String\(value\)\) \?\? value/);
});

test('renderEditableSidebar delegates its shell to the shared sidebar rail instead of rendering standalone cards', () => {
  assert.match(editableSidebar, /renderSidebarRail\(/);
  assert.doesNotMatch(editableSidebar, /pluginOptionCard/);
});

test('renderEditableSidebar keeps the reviewer select bound to shared reviewer candidate options', () => {
  assert.match(editableSidebar, /options=\{selectOptions\}/);
});
