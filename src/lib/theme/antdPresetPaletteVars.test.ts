import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import {
  buildAntPresetPaletteMapTokens,
  createPresetPaletteAlgorithm,
} from './antdPresetPaletteVars.ts';
import { theme as antdThemeConfig } from 'antd';

const readTokenTheme = (filename: string) =>
  JSON.parse(
    readFileSync(join(process.cwd(), 'src/lib/theme', filename), 'utf8'),
  ) as {
    token: Record<string, string>;
  };

const providerSource = readFileSync(
  join(process.cwd(), 'src/lib/providers/theme-override-provider.tsx'),
  'utf8',
);

test('maps only Ant preset palette map tokens from the token source', () => {
  const vars = buildAntPresetPaletteMapTokens(
    readTokenTheme('figmaTokens.json').token,
  );

  assert.equal(vars.blue3, '#d3e2ff');
  assert.equal(vars.geekblue10, '#030852');
  assert.equal(vars.gold1, '#fffbe6');
  assert.equal(vars.pink6, '#eb2f96');
  assert.equal(vars.mint1, undefined);
  assert.equal(vars.colorPrimary, undefined);
  assert.equal(Object.keys(vars).length, 130);
});

test('uses dark preset palette values when the dark token source is passed', () => {
  const vars = buildAntPresetPaletteMapTokens(
    readTokenTheme('figmaTokens.dark.json').token,
  );

  assert.equal(vars.blue3, '#15314f');
  assert.equal(vars.red6, '#b4454f');
  assert.equal(vars.lime9, '#e4f88b');
});

test('wraps the Ant default algorithm and overrides only preset palette map tokens', () => {
  const tokenSource = readTokenTheme('figmaTokens.json').token;
  const algorithm = createPresetPaletteAlgorithm(
    antdThemeConfig.defaultAlgorithm,
    tokenSource,
  );
  const derived = algorithm({
    ...antdThemeConfig.defaultSeed,
    colorPrimary: tokenSource.colorPrimary,
  });

  assert.equal(derived.blue3, '#d3e2ff');
  assert.equal(derived.blue6, '#5f8dff');
  assert.equal(derived.colorPrimary, '#5f8dff');
  assert.equal(typeof derived.colorPrimaryBg, 'string');
});

test('wires the preset palette override through theme.algorithm instead of App style injection', () => {
  assert.match(
    providerSource,
    /antdDarkAlgorithm,\s*antdDarkTheme,\s*antdLightAlgorithm,\s*antdTheme/,
  );
  assert.match(
    providerSource,
    /algorithm:\s*resolvedThemeMode === 'dark'\s*\?\s*antdDarkAlgorithm\s*:\s*antdLightAlgorithm/,
  );
  assert.doesNotMatch(providerSource, /<App style=\{presetPaletteCssVariables\}>/);
});
