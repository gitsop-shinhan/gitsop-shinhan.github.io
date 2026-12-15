import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PROJECT_SIDE_PANEL_DRAWER_GUTTER_PX,
  PROJECT_SIDE_PANEL_DRAWER_MAX_WIDTH_PX,
  projectSidePanelDrawerSize,
} from './drawer.ts';

test('project side panel preset uses the shared 1172px width cap', () => {
  assert.equal(PROJECT_SIDE_PANEL_DRAWER_MAX_WIDTH_PX, 1172);
  assert.equal(PROJECT_SIDE_PANEL_DRAWER_GUTTER_PX, 32);
  assert.equal(projectSidePanelDrawerSize, 'min(1172px, calc(100vw - 32px))');
});
