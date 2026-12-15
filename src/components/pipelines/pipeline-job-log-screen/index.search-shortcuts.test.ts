import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-job-log-screen/index.tsx'),
  'utf8',
);

test('pipeline job log search input handles Enter and Shift+Enter shortcuts for match navigation', () => {
  assert.match(source, /const\s+isSearchInputDirty\s*=\s*searchInput\.trim\(\)\s*!==\s*searchTerm\.trim\(\);/);
  assert.match(source, /const\s+handleSearchInputKeyDown\s*=\s*\(event:\s*[A-Za-z]+<HTMLInputElement>\)\s*=>/);
  assert.match(source, /if\s*\(\s*event\.key\s*!==\s*'Enter'\s*\)\s*\{\s*return;\s*\}/);
  assert.match(source, /if\s*\(\s*isSearchInputDirty\s*\|\|\s*searchMatches\.length\s*===\s*0\s*\)\s*\{\s*return;\s*\}/);
  assert.match(source, /event\.preventDefault\(\);/);
  assert.match(source, /event\.stopPropagation\(\);/);
  assert.match(source, /if\s*\(\s*event\.shiftKey\s*\)\s*\{\s*goPrevMatch\(\);\s*return;\s*\}/);
  assert.match(source, /goNextMatch\(\);/);
  assert.match(source, /<Input\.Search[\s\S]*onKeyDownCapture=\{handleSearchInputKeyDown\}/);
});
