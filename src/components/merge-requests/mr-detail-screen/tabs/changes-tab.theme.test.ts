import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHANGE_PANEL_WIDTH,
  createChangesDiffTheme,
  createChangesTabStyleVars,
  resolveInitialChangesViewState,
} from './changes-tab.theme.ts';

const lightToken = {
  colorBgContainer: '#f6f8fc',
  colorBgLayout: '#f6f8fc',
  colorBgBase: '#ffffff',
  colorWhite: '#ffffff',
  colorFillAlter: '#fafcff',
  colorFillSecondary: '#eef1f6',
  colorFillQuaternary: '#fafcff',
  colorBorder: '#d7dde6',
  colorBorderSecondary: '#e4e8ef',
  colorText: '#0d121a',
  colorTextSecondary: '#4b586b',
  colorTextTertiary: '#8c98aa',
  colorSuccess: '#52c41a',
  colorSuccessBg: '#f6ffed',
  colorSuccessBgHover: '#dff6cb',
  colorError: '#ff4d4f',
  colorErrorBg: '#fff1f0',
  colorErrorBgHover: '#ffd8d4',
  colorPrimaryBg: '#f5f8ff',
  colorPrimaryBgHover: '#e8f0ff',
};

test('uses the figma panel width and expanded split default state', () => {
  assert.equal(CHANGE_PANEL_WIDTH, 236);
  assert.deepEqual(resolveInitialChangesViewState(), {
    isSidebarCollapsed: false,
    viewType: 'split',
  });
});

test('maps layout surfaces to the files panel tokens', () => {
  const styleVars = createChangesTabStyleVars(lightToken);

  assert.equal(styleVars['--mr-changes-surface-bg'], lightToken.colorBgBase);
  assert.equal(styleVars['--mr-changes-panel-bg'], lightToken.colorBgLayout);
  assert.equal(styleVars['--mr-changes-panel-section-bg'], lightToken.colorFillAlter);
  assert.equal(styleVars['--mr-changes-panel-selected-bg'], lightToken.colorPrimaryBgHover);
});

test('maps diff colors to the figma line treatment tokens', () => {
  const diffTheme = createChangesDiffTheme(lightToken);

  assert.equal(diffTheme.background, lightToken.colorBgBase);
  assert.equal(diffTheme.headerBackground, 'var(--ant-shi-color-neutral-3)');
  assert.equal(diffTheme.borderColor, lightToken.colorBorderSecondary);
  assert.equal(diffTheme.gutterSelectedBackground, lightToken.colorBgBase);
  assert.equal(diffTheme.codeSelectedBackground, lightToken.colorBgBase);
  assert.equal(diffTheme.gutterInsertBackground, lightToken.colorSuccessBgHover);
  assert.equal(diffTheme.codeInsertBackground, lightToken.colorSuccessBg);
  assert.equal(diffTheme.gutterDeleteBackground, lightToken.colorErrorBgHover);
  assert.equal(diffTheme.codeDeleteBackground, lightToken.colorErrorBg);
});
