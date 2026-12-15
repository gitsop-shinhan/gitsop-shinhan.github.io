import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const labelsSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/labels/index.tsx'),
  'utf8',
);

const labelsStyleSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/labels/index.module.css'),
  'utf8',
);

test('ShiTagLabel keeps the shared default compact sizing contract', () => {
  assert.match(labelsSource, /'--shi-tag-padding-block': '4px'/);
  assert.match(labelsSource, /'--shi-tag-padding-inline': '6px'/);
  assert.match(labelsSource, /'--shi-tag-font-size': `\$\{token\.fontSizeSM\}px`/);
  assert.match(labelsSource, /'--shi-tag-line-height': '16px'/);
  assert.match(labelsStyleSource, /\.label\s*\{[\s\S]*max-width:\s*202px;/);
});
