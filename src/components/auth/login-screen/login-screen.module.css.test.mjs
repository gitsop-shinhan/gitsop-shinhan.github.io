import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cssPath = path.join(__dirname, 'login-screen.module.css');

test('login background glow css avoids typed arithmetic unsupported by Chrome 100', async () => {
  const css = await readFile(cssPath, 'utf8');

  assert.doesNotMatch(css, /calc\([^)]*\/[^)]*\)/);
  assert.doesNotMatch(css, /calc\([^)]*\*[^)]*\)/);
  assert.doesNotMatch(css, /backdrop-filter/);
  assert.doesNotMatch(css, /color-mix\(/);
  assert.doesNotMatch(css, /@property/);
});
