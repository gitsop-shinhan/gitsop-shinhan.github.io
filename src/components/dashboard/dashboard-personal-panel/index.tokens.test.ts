import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/index.tsx'),
  'utf8',
);

const antdThemeSource = readFileSync(
  join(process.cwd(), 'src/lib/theme/antdTheme.ts'),
  'utf8',
);

const lightTokens = JSON.parse(
  readFileSync(join(process.cwd(), 'src/lib/theme/figmaTokens.json'), 'utf8'),
) as { token: Record<string, unknown> };

const darkTokens = JSON.parse(
  readFileSync(join(process.cwd(), 'src/lib/theme/figmaTokens.dark.json'), 'utf8'),
) as { token: Record<string, unknown> };

test('forest heatmap uses palette tokens from the raw figma token source', () => {
  assert.match(antdThemeSource, /filter\(\(\[key\]\) => !key\.includes\('\.'\)\)/);
  assert.equal(typeof lightTokens.token.colorJandi, 'string');
  assert.equal(typeof darkTokens.token.colorJandi, 'string');
  assert.equal(typeof lightTokens.token['blue.2'], 'string');
  assert.equal(typeof lightTokens.token['blue.3'], 'string');
  assert.equal(typeof lightTokens.token['blue.4'], 'string');
  assert.equal(typeof lightTokens.token['blue.5'], 'string');
  assert.equal(typeof lightTokens.token['blue.6'], 'string');
  assert.equal(typeof lightTokens.token['blue.7'], 'string');
  assert.equal(typeof darkTokens.token['blue.2'], 'string');
  assert.equal(typeof darkTokens.token['blue.3'], 'string');
  assert.equal(typeof darkTokens.token['blue.4'], 'string');
  assert.equal(typeof darkTokens.token['blue.5'], 'string');
  assert.equal(typeof darkTokens.token['blue.6'], 'string');
  assert.equal(typeof darkTokens.token['blue.7'], 'string');
  assert.match(source, /useThemeOverride/);
  assert.match(source, /const \{ resolvedThemeMode \} = useThemeOverride\(\);/);
  assert.match(source, /const isDarkTheme = resolvedThemeMode === 'dark';/);
  assert.match(source, /\['--forest-switch-button-bg' as string\]: getPaletteTokenValue\('blue\.2', isDarkTheme\)/);
  assert.match(source, /\['--forest-switch-button-border' as string\]: getPaletteTokenValue\('blue\.5', isDarkTheme\)/);
  assert.match(source, /\['--forest-heatmap-level-0' as string\]: getPaletteTokenValue\('colorJandi', isDarkTheme\)/);
  assert.match(source, /\['--forest-heatmap-level-1' as string\]: getPaletteTokenValue\('blue\.3', isDarkTheme\)/);
  assert.match(source, /\['--forest-heatmap-level-2' as string\]: getPaletteTokenValue\('blue\.4', isDarkTheme\)/);
  assert.match(source, /\['--forest-heatmap-level-3' as string\]: getPaletteTokenValue\('blue\.5', isDarkTheme\)/);
  assert.match(source, /\['--forest-heatmap-level-4' as string\]: getPaletteTokenValue\('blue\.6', isDarkTheme\)/);
  assert.match(source, /\['--forest-heatmap-level-5' as string\]: getPaletteTokenValue\('blue\.7', isDarkTheme\)/);
  assert.doesNotMatch(source, /extendedToken\['blue\.[2-7]'\]/);
});

test('forest stat card background uses the shared neutral surface token', () => {
  assert.equal(typeof lightTokens.token.shiColorNeutral0, 'string');
  assert.equal(typeof darkTokens.token.shiColorNeutral0, 'string');
  assert.match(source, /\['--forest-stat-bg' as string\]: extendedToken\.shiColorNeutral0 \?\? token\.colorBgContainer/);
});

test('forest stat cards only opt into the tertiary shadow token', () => {
  assert.match(source, /\['--forest-stat-shadow' as string\]: extendedToken\.boxShadowTertiary \?\? 'none'/);
  assert.doesNotMatch(source, /\['--forest-stat-shadow' as string\]: token\.boxShadowSecondary/);
  assert.doesNotMatch(source, /\['--forest-stat-shadow' as string\]: extendedToken\.boxShadowTertiary \?\? extendedToken\.boxShadowSecondary/);
});

test('forest stat cards use the secondary border token', () => {
  const css = readFileSync(
    join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-personal-panel.module.css'),
    'utf8',
  );
  const statCardBlock = css.match(/\.statCard\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(statCardBlock, /border:\s*1px solid var\(--ant-color-border-secondary\);/);
});
