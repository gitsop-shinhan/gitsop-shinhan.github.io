import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/auth/login-screen/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/auth/login-screen/login-screen.module.css'),
  'utf8',
);

test('login screen prevents drag start when the interaction begins from an image', () => {
  assert.match(screenSource, /onDragStart=\{handleImageDragStart\}/);
  assert.match(screenSource, /event\.target instanceof HTMLElement/);
  assert.match(screenSource, /event\.target\.closest\('img'\)/);
  assert.match(screenSource, /event\.preventDefault\(\);/);
});

test('login screen disables selection affordances for images without blocking the whole page', () => {
  assert.match(
    cssSource,
    /\.page :global\(img\)\s*\{[\s\S]*user-select:\s*none;[\s\S]*-webkit-user-select:\s*none;[\s\S]*-webkit-user-drag:\s*none;/,
  );
  assert.doesNotMatch(cssSource, /\.page\s*\{[^}]*user-select:\s*none;/);
});
