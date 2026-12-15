import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const nextConfigSource = readFileSync(
  join(process.cwd(), 'next.config.ts'),
  'utf8',
);

const gitignoreSource = readFileSync(
  join(process.cwd(), '.gitignore'),
  'utf8',
);

test('next config allows overriding distDir via NEXT_DIST_DIR while keeping .next as default', () => {
  assert.match(nextConfigSource, /distDir:\s*process\.env\.NEXT_DIST_DIR\s*\?\?\s*'\.next'/);
});

test('next config forces webpackBuildWorker for stable production builds with custom webpack config', () => {
  assert.match(
    nextConfigSource,
    /experimental:\s*\{[\s\S]*webpackBuildWorker:\s*true[\s\S]*\}/,
  );
});

test('gitignore excludes the dedicated build output directory', () => {
  assert.match(gitignoreSource, /^\/\.next-build\/$/m);
});
