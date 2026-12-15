import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/commits/commit-list-screen/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/commits/commit-list-screen/commit-list-screen.module.css'),
  'utf8',
);

test('commit list screen uses Input.Search for the shared search appearance while keeping 280px width', () => {
  assert.match(screenSource, /<Input\.Search[\s\S]*className=\{styles\.searchInput\}/);
  assert.match(screenSource, /allowClear/);
  assert.doesNotMatch(screenSource, /suffix=\{<SearchOutlined \/>}/);
  assert.match(cssSource, /\.searchInput\s*\{[\s\S]*width:\s*280px;/);
});
