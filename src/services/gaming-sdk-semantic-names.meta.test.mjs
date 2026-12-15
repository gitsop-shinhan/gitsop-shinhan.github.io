import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const gamingApiSource = readFileSync(
  join(process.cwd(), 'src/services/gaming-api.ts'),
  'utf8',
);
const gamingSdkEndpointsSource = readFileSync(
  join(process.cwd(), 'lib/gaming-sdk/src/endpoints/game.ts'),
  'utf8',
);
const gamingSdkTypesSource = readFileSync(
  join(process.cwd(), 'lib/gaming-sdk/src/types/game.ts'),
  'utf8',
);

const keptFunctionRenames = [
  ['getGameStatsDaily', 'listDailyStats'],
];

const keptTypeStemRenames = [
  ['GetGameStatsDaily', 'ListDailyStats'],
];

test('gaming api imports semantic gaming sdk names without old generated names', () => {
  assert.match(gamingApiSource, /from '@\/demo\/client';/);
  assert.match(gamingApiSource, /from '\.\.\/\.\.\/lib\/gaming-sdk\/src\/endpoints\/game';/);

  for (const [oldName, newName] of keptFunctionRenames) {
    assert.match(gamingApiSource, new RegExp(`\\b${newName}\\b`));
    assert.doesNotMatch(gamingApiSource, new RegExp(`\\b${oldName}\\b`));
  }
});

test('gaming sdk endpoint module exports semantic function names', () => {
  for (const [oldName, newName] of keptFunctionRenames) {
    assert.match(gamingSdkEndpointsSource, new RegExp(`export async function\\s+${newName}\\b`));
    assert.doesNotMatch(gamingSdkEndpointsSource, new RegExp(`export async function\\s+${oldName}\\b`));
  }
});

test('gaming sdk companion types use semantic stems', () => {
  for (const [oldStem, newStem] of keptTypeStemRenames) {
    assert.match(gamingSdkTypesSource, new RegExp(`export type\\s+${newStem}Request\\b`));
    assert.doesNotMatch(gamingSdkTypesSource, new RegExp(`export type\\s+${oldStem}Request\\b`));
  }
});
