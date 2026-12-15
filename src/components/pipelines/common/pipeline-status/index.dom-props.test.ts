import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-status/index.tsx'),
  'utf8',
);

test('status glyph icons consume accentColor before spreading svg props', () => {
  for (const name of ['Passed', 'Failed', 'Pending', 'Running', 'Canceled', 'Manual']) {
    const body = source.split('const ' + name + 'Icon = ')[1]?.split('\n};')[0] ?? '';
    assert.match(body, /const \{ accentColor, contrastColor, secondaryColor, \.\.\.svgProps \} = props;/);
    assert.match(body, /<ShiIcon\w+Svg aria-hidden="true" \{\.\.\.svgProps\}/);
  }
  assert.match(
    source,
    /const SkippedIcon = \(\{ accentColor, contrastColor, secondaryColor, \.\.\.props \}: StatusIconProps\) => \{/,
  );
  assert.match(
    source,
    /const NoPipelineIcon = \(\{ accentColor, contrastColor, secondaryColor, \.\.\.props \}: StatusIconProps\) => \{/,
  );
  assert.match(source, /void accentColor;/);
});
