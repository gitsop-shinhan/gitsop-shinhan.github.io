import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/icons/IconBase.tsx'),
  'utf8',
);

test('IconBase renders the spin wrapper only when spin is enabled', () => {
  assert.match(source, /const shouldSpin = spin \|\| defaultSpin;/);
  assert.match(source, /const content = ResolvedSvgComponent \?/);
  assert.match(source, /\{shouldSpin \? <span className=\{styles\.spinLayer\}>\{content\}<\/span> : content\}/);
});
