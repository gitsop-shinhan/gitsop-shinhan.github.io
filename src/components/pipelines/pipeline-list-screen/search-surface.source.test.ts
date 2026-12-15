import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css'),
  'utf8',
);

test('pipeline search composer separates the dropdown surface token from the input shell background', () => {
  assert.match(screenSource, /'--pipeline-search-dropdown-bg'\?:\s*string;/);
  assert.match(
    screenSource,
    /'--pipeline-search-dropdown-bg':\s*token\.colorBgElevated\s*\?\?\s*token\.colorBgContainer,/,
  );
  assert.match(
    cssSource,
    /\.searchInputShell\s*\{[\s\S]*background:\s*var\(--pipeline-search-bg\);[\s\S]*\}/,
  );
  assert.match(
    cssSource,
    /\.searchDropdown\s*\{[\s\S]*background:\s*var\(--pipeline-search-dropdown-bg\);[\s\S]*\}/,
  );
});
