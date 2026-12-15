import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/gamification/game-canvas/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/gamification/game-canvas/game-canvas.module.css'),
  'utf8',
);

test('game canvas uses square corners inside the panel shell', () => {
  assert.match(source, /\['--game-canvas-radius' as string\]: '0px'/);

  const rootBlock = css.match(/\.root\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(rootBlock, /border-radius:\s*var\(--game-canvas-radius\);/);
});
