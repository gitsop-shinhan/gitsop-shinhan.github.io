import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-status/index.tsx'),
  'utf8',
);

const stylesSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-status/pipeline-status.module.css'),
  'utf8',
);

test('pipeline status tag uses exact figma spacing and size metrics', () => {
  assert.match(
    source,
    /const iconSize = 20;/,
  );
  assert.match(
    source,
    /const height = 24;/,
  );
  assert.match(
    source,
    /const STATUS_LABEL_GAP_PX = 4;/,
  );
  assert.match(
    source,
    /gap: `\$\{STATUS_LABEL_GAP_PX\}px`,/,
  );
});

test('flex alignment and gap replace the Ant Tag margins on the SVG and its label wrapper', () => {
  assert.match(source, /alignItems: 'center'/);
  assert.match(stylesSource, /:global\(\.ant-tag\)\.tagRoot > svg\.tagIcon\s*\{[^}]*margin-block-end: 0;/);
  assert.match(stylesSource, /:global\(\.ant-tag\)\.tagRoot > svg\.tagIcon \+ span\s*\{[^}]*margin-inline-start: 0;/);
});
