import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/shi-card/git/index.tsx'),
  'utf8',
);

const scenarios = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/shiCardGit.scenarios.ts'),
  'utf8',
);

test('shi git card supports a dashboard size variant', () => {
  assert.match(source, /export type ShiCardGitSize = 'default' \| 'dashboard'/);
  assert.match(source, /size\?: ShiCardGitSize;/);
  assert.match(source, /iconSize\?: number;/);
  assert.match(source, /const size = props\.size \?\? 'default';/);
  assert.match(source, /const resolvedIconSize = props\.iconSize \?\? iconSize;/);
  assert.match(source, /size === 'dashboard'/);
  assert.match(source, /const addCardBackground = ADD_CARD_BACKGROUND;/);
});

test('shi git card stories exercise the dashboard size variant', () => {
  assert.match(scenarios, /size: 'dashboard'/);
  assert.match(scenarios, /iconSize: 20/);
});
