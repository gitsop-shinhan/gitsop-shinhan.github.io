import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const basicStatusSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/basic-status/index.tsx'),
  'utf8',
);

const basicStatusStyleSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/basic-status/index.module.css'),
  'utf8',
);

test('ShiTagBasicStatus exposes six tone variants', () => {
  assert.match(
    basicStatusSource,
    /export type ShiTagBasicStatusTone =[\s\S]*'blue'[\s\S]*'yellow'[\s\S]*'red'[\s\S]*'green'[\s\S]*'neutral'[\s\S]*'darkneutral'/,
  );
});

test('ShiTagBasicStatus tone styles include all six colors', () => {
  assert.match(basicStatusStyleSource, /\.tag\s*\{[\s\S]*width:\s*fit-content;/);
  assert.match(basicStatusStyleSource, /var\(--shi-tag-basic-bg\)/);
  assert.match(basicStatusStyleSource, /var\(--shi-tag-basic-color\)/);
  assert.doesNotMatch(basicStatusStyleSource, /var\(--shi-tag-basic-border-width\)/);
  assert.doesNotMatch(basicStatusStyleSource, /var\(--shi-tag-basic-border-color\)/);
  assert.match(basicStatusSource, /const resolveToneStyles =/);
  assert.match(basicStatusSource, /case 'blue'/);
  assert.match(basicStatusSource, /case 'yellow'/);
  assert.match(basicStatusSource, /case 'red'/);
  assert.match(basicStatusSource, /case 'green'/);
  assert.match(basicStatusSource, /case 'neutral'/);
  assert.match(basicStatusSource, /case 'darkneutral'/);
  assert.match(basicStatusSource, /colorPrimaryBg/);
  assert.match(basicStatusSource, /colorWarningBg/);
  assert.match(basicStatusSource, /colorErrorBg/);
  assert.match(basicStatusSource, /colorSuccessBg/);
  assert.doesNotMatch(basicStatusSource, /\blineWidth\b/);
  assert.doesNotMatch(basicStatusSource, /colorPrimaryBorder/);
  assert.doesNotMatch(basicStatusSource, /colorWarningBorder/);
  assert.doesNotMatch(basicStatusSource, /colorErrorBorder/);
  assert.doesNotMatch(basicStatusSource, /colorSuccessBorder/);
  assert.match(basicStatusSource, /borderRadius999/);
  assert.doesNotMatch(basicStatusSource, /--shi-tag-basic-border-width/);
  assert.doesNotMatch(basicStatusSource, /--shi-tag-basic-border-color/);
});
