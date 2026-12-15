import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const headerProfileMenuSource = readFileSync(
  join(
    process.cwd(),
    'src/components/layout/app-header/header-profile-menu.tsx',
  ),
  'utf8',
);

const headerProfileMenuCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/layout/app-header/header-profile-menu.module.css',
  ),
  'utf8',
);

const appHeaderSource = readFileSync(
  join(
    process.cwd(),
    'src/components/layout/app-header/index.tsx',
  ),
  'utf8',
);

const headerProfileMenuScenarioSource = readFileSync(
  join(
    process.cwd(),
    'src/stories/scenarios/headerProfileMenu.scenarios.ts',
  ),
  'utf8',
);

test('header profile menu removes theme quick editor actions and related wiring', () => {
  assert.doesNotMatch(headerProfileMenuSource, /themeEditorActions/);
  assert.doesNotMatch(headerProfileMenuSource, /themeEditorLightButton/);
  assert.doesNotMatch(headerProfileMenuSource, /themeEditorDarkButton/);
  assert.doesNotMatch(headerProfileMenuSource, /onThemeEditorClick/);
  assert.doesNotMatch(headerProfileMenuSource, /activeThemeEditorMode/);
  assert.doesNotMatch(headerProfileMenuSource, /resolvedThemeMode/);

  assert.doesNotMatch(headerProfileMenuCssSource, /\.themeEditorActions\s*\{/);
  assert.doesNotMatch(headerProfileMenuCssSource, /\.themeEditorButton\s*\{/);
  assert.doesNotMatch(headerProfileMenuCssSource, /\.themeEditorButtonResolved\s*\{/);
  assert.doesNotMatch(headerProfileMenuCssSource, /\.themeEditorButtonActive\s*\{/);

  assert.doesNotMatch(appHeaderSource, /themeEditorLightButton/);
  assert.doesNotMatch(appHeaderSource, /themeEditorDarkButton/);
  assert.doesNotMatch(appHeaderSource, /onThemeEditorClick=\{openThemeEditor\}/);
  assert.doesNotMatch(appHeaderSource, /activeThemeEditorMode=\{editingMode\}/);
  assert.doesNotMatch(appHeaderSource, /resolvedThemeMode=\{resolvedThemeMode\}/);
  assert.doesNotMatch(appHeaderSource, /<BasicModal/);
  assert.doesNotMatch(appHeaderSource, /THEME_JSON_TEMPLATE/);

  assert.doesNotMatch(headerProfileMenuScenarioSource, /themeEditorLightButton/);
  assert.doesNotMatch(headerProfileMenuScenarioSource, /themeEditorDarkButton/);
  assert.doesNotMatch(headerProfileMenuScenarioSource, /onThemeEditorClick/);
  assert.doesNotMatch(headerProfileMenuScenarioSource, /activeThemeEditorMode/);
  assert.doesNotMatch(headerProfileMenuScenarioSource, /resolvedThemeMode/);
});
