import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const iconBaseCss = readFileSync(
  join(process.cwd(), 'src/components/common/icons/icon-base.module.css'),
  'utf8',
);

test('IconBase does not force color inheritance so consumer icon colors can win', () => {
  assert.doesNotMatch(iconBaseCss, /\.root\s*\{[\s\S]*color:\s*inherit;/);
  assert.match(iconBaseCss, /\.root\s*\{[\s\S]*display:\s*inline-flex;/);
});
