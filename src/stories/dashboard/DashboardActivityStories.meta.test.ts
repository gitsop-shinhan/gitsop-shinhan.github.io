import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const feedStorySource = readFileSync(
  join(process.cwd(), 'src/stories/dashboard/DashboardActivityFeedScreen.stories.tsx'),
  'utf8',
);

const panelStorySource = readFileSync(
  join(process.cwd(), 'src/stories/dashboard/DashboardActivityThreadPanel.stories.tsx'),
  'utf8',
);

const decoratorSource = readFileSync(
  join(process.cwd(), 'src/stories/dashboard/theme-mode.decorator.tsx'),
  'utf8',
);

test('dashboard activity feed story renders inside the dashboard theme decorator', () => {
  assert.match(feedStorySource, /DashboardStoryThemeDecorator/);
  assert.match(feedStorySource, /DashboardActivityFeedScreenStoryShell/);
});

test('dashboard activity thread panel story renders inside the dashboard theme decorator', () => {
  assert.match(panelStorySource, /DashboardStoryThemeDecorator/);
  assert.match(panelStorySource, /DashboardActivityThreadPanelStoryShell/);
});

test('dashboard theme decorator provides ThemeOverride context for token-aware stories', () => {
  assert.match(decoratorSource, /ThemeOverrideProvider/);
  assert.match(decoratorSource, /const \{ setThemeMode \} = useThemeOverride\(\);/);
  assert.match(decoratorSource, /export function DashboardStoryThemeDecorator/);
});
