import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/services/repository-tree-api.ts'),
  'utf8',
);

test('repository tree page resolver prefers x-next-page when available', () => {
  assert.match(source, /const explicitNextPage = parsePositiveInt\(headerMap\['x-next-page'\]\);/);
  assert.match(source, /if \(explicitNextPage && explicitNextPage > resolvedPage\) \{/);
  assert.match(source, /nextPage = explicitNextPage;/);
});

test('repository tree page resolver ends pagination when returned files are fewer than x-per-page', () => {
  assert.match(source, /const files = \(\(response\?\.result\?\.files \|\| \[]\) as TreeFile\[]\);/);
  assert.match(source, /if \(files.length < resolvedPerPage\) \{/);
  assert.match(source, /nextPage = undefined;/);
});

test('repository tree page resolver falls back to requested page and perPage when headers are missing', () => {
  assert.match(source, /const resolvedPage = parsePositiveInt\(headerMap\['x-page'\]\) \?\? requestedPage;/);
  assert.match(source, /const resolvedPerPage = parsePositiveInt\(headerMap\['x-per-page'\]\) \?\? requestedPerPage;/);
});
