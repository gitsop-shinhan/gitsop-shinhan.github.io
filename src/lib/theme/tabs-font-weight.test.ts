import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const globalsCss = readFileSync(
  join(process.cwd(), 'src/app/globals.css'),
  'utf8',
);

test('global tabs typography sets default and active tab font weights', () => {
  assert.match(
    globalsCss,
    /\.gitsop :where\(\.ant-tabs-tab \.ant-tabs-tab-btn\)\s*\{[\s\S]*font-weight:\s*500;/,
  );
  assert.match(
    globalsCss,
    /\.gitsop :where\(\.ant-tabs-tab\.ant-tabs-tab-active \.ant-tabs-tab-btn\)\s*\{[\s\S]*font-weight:\s*700;/,
  );
});
