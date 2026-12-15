import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/components/common/tag-create-modal/index.tsx'),
  'utf8',
);

test('tag create modal uses the shared grouped ref selector instead of separate target-type controls', () => {
  assert.match(tsx, /import RepositoryRefSelect from '\@\/components\/repository\/repository-ref-select';/);
  assert.match(tsx, /<RepositoryRefSelect/);
  assert.doesNotMatch(tsx, /fieldTargetType/);
});

test('tag create modal rejects whitespace in tag name', () => {
  assert.match(tsx, /validationNameNoWhitespace/);
  assert.match(tsx, /\/\\s\/\.test\(normalizedValue\)/);
});
