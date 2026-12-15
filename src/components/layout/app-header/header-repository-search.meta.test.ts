import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/components/layout/app-header/header-repository-search.tsx'),
  'utf8',
);

test('header repository search does not mount a controlled Ant Input directly inside AutoComplete', () => {
  assert.doesNotMatch(
    tsx,
    /<AutoComplete\b[\s\S]*?<Input[\s\S]*?value=\{inputValue\}/,
  );
});
