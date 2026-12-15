import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const providerSource = readFileSync(
  join(process.cwd(), 'src/lib/providers/theme-override-provider.tsx'),
  'utf8',
);

const boundarySource = readFileSync(
  join(process.cwd(), 'src/app/login/_components/LoginThemeBoundary.tsx'),
  'utf8',
);

const storySource = readFileSync(
  join(process.cwd(), 'src/stories/auth/LoginScreen.stories.tsx'),
  'utf8',
);

test('theme override provider supports route-level forced theme sync', () => {
  assert.match(providerSource, /const \[routeThemeMode, setRouteThemeModeState\]/);
  assert.match(providerSource, /setRouteThemeMode: \(mode: AppThemeOverrideMode \| null\) => void;/);
  assert.match(providerSource, /routeThemeMode \?\? \(themeMode === 'system' \? systemThemeMode : themeMode\)/);
});

test('login theme boundary forces the route into light mode through the shared provider', () => {
  assert.match(boundarySource, /useLayoutEffect/);
  assert.match(boundarySource, /const \{ setRouteThemeMode \} = useThemeOverride\(\);/);
  assert.match(boundarySource, /setRouteThemeMode\('light'\);/);
  assert.match(boundarySource, /setRouteThemeMode\(null\);/);
  assert.doesNotMatch(boundarySource, /<ConfigProvider/);
});

test('login screen stories cover a dark outer environment while the route stays forced light', () => {
  assert.match(storySource, /themeMode\?: 'light' \| 'dark'/);
  assert.match(storySource, /<LoginThemeBoundary>/);
  assert.match(storySource, /HappyPathDarkEnvironment/);
  assert.match(storySource, /ErrorDarkEnvironment/);
});
