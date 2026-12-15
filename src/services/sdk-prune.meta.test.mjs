import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const root = process.cwd();

const loadCatalog = (sdk) => JSON.parse(readFileSync(
  join(root, `docs/sdk-refactor/${sdk}.symbols.json`),
  'utf8',
));

const loadSource = (path) => readFileSync(join(root, path), 'utf8');

const assertRemovedSymbolsAbsent = ({ sdk, endpointPath, typesPath }) => {
  const catalog = loadCatalog(sdk);
  const endpointSource = loadSource(endpointPath);
  const typesSource = loadSource(typesPath);

  const removedFunctions = catalog.symbols
    .filter((symbol) => symbol.kind === 'function' && symbol.decision === 'remove')
    .map((symbol) => symbol.exportName);
  const removedTypes = catalog.symbols
    .filter((symbol) => symbol.kind === 'type' && symbol.decision === 'remove')
    .map((symbol) => symbol.exportName);

  for (const name of removedFunctions) {
    assert.doesNotMatch(endpointSource, new RegExp(`export async function\\s+${name}\\b`));
    assert.doesNotMatch(endpointSource, new RegExp(`export const\\s+${name}Path\\b`));
  }

  for (const name of removedTypes) {
    assert.doesNotMatch(typesSource, new RegExp(`export type\\s+${name}\\b`));
  }
};

const assertRemovedSymbolsAbsentAcrossModules = ({ sdk, endpointPaths, typesPaths }) => {
  for (const endpointPath of endpointPaths) {
    assertRemovedSymbolsAbsent({
      sdk,
      endpointPath,
      typesPath: typesPaths[0],
    });
  }

  const catalog = loadCatalog(sdk);
  const removedTypes = catalog.symbols
    .filter((symbol) => symbol.kind === 'type' && symbol.decision === 'remove')
    .map((symbol) => symbol.exportName);

  for (const typesPath of typesPaths) {
    const typesSource = loadSource(typesPath);
    for (const name of removedTypes) {
      assert.doesNotMatch(typesSource, new RegExp(`export type\\s+${name}\\b`));
    }
  }
};

test('gaming sdk source excludes all symbols marked remove in the catalog', () => {
  assertRemovedSymbolsAbsent({
    sdk: 'gaming-sdk',
    endpointPath: 'lib/gaming-sdk/src/endpoints/game.ts',
    typesPath: 'lib/gaming-sdk/src/types/game.ts',
  });
});

test('pms sdk source excludes all symbols marked remove in the catalog', () => {
  assertRemovedSymbolsAbsentAcrossModules({
    sdk: 'pms-sdk',
    endpointPaths: [
      'lib/pms-sdk/src/endpoints/project.ts',
      'lib/pms-sdk/src/endpoints/projects.ts',
      'lib/pms-sdk/src/endpoints/templates.ts',
    ],
    typesPaths: [
      'lib/pms-sdk/src/types/project.ts',
      'lib/pms-sdk/src/types/projects.ts',
      'lib/pms-sdk/src/types/templates.ts',
    ],
  });
});

test('api sdk source excludes all symbols marked remove in the catalog', () => {
  const catalog = loadCatalog('api-sdk');
  const removedFunctions = catalog.symbols
    .filter((symbol) => symbol.kind === 'function' && symbol.decision === 'remove')
    .map((symbol) => symbol.exportName);

  const endpointPaths = [
    'lib/api-sdk/src/endpoints/dashboard.ts',
    'lib/api-sdk/src/endpoints/default.ts',
    'lib/api-sdk/src/endpoints/git.ts',
    'lib/api-sdk/src/endpoints/gitMr.ts',
    'lib/api-sdk/src/endpoints/gitlabrunner.ts',
    'lib/api-sdk/src/endpoints/itbpi.ts',
    'lib/api-sdk/src/endpoints/login.ts',
    'lib/api-sdk/src/endpoints/mgnt.ts',
    'lib/api-sdk/src/endpoints/mngt.ts',
    'lib/api-sdk/src/endpoints/profile.ts',
    'lib/api-sdk/src/endpoints/project.ts',
    'lib/api-sdk/src/endpoints/user.ts',
  ];

  for (const endpointPath of endpointPaths) {
    const endpointSource = loadSource(endpointPath);
    for (const name of removedFunctions) {
      assert.doesNotMatch(endpointSource, new RegExp(`export async function\\s+${name}\\b`));
      assert.doesNotMatch(endpointSource, new RegExp(`export const\\s+${name}Path\\b`));
    }
  }
});
