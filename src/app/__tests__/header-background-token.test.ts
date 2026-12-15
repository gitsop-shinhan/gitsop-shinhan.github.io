import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const globalsCssSource = readFileSync(
  join(process.cwd(), 'src/app/globals.css'),
  'utf8',
);

test('maps the header background variable inside the gitsop scope to the shiColorNeutral2 antd css variable', () => {
  assert.match(
    globalsCssSource,
    /\.gitsop\s*\{[\s\S]*--color-bg-header:\s*var\(--ant-shi-color-neutral-2\);[\s\S]*\}/,
  );
});

test('does not leave a fallback hex on the header background variable bridge', () => {
  assert.doesNotMatch(globalsCssSource, /--color-bg-header:\s*var\(--ant-shi-color-neutral-2,\s*#/);
});
