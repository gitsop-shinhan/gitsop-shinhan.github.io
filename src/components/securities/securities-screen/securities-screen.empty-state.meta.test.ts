import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const sourcePath = path.join(
  process.cwd(),
  'src/components/securities/securities-screen/securities-screen.tsx',
);
const cssPath = path.join(
  process.cwd(),
  'src/components/securities/securities-screen/securities-screen.module.css',
);

test('SecuritiesScreen uses the shared repository empty illustration for all empty-state variants', () => {
  const source = fs.readFileSync(sourcePath, 'utf8');

  assert.doesNotMatch(source, /import Image from 'next\/image';/);
  assert.match(
    source,
    /import RepositoryEmptyStateImage from '@\/components\/common\/repository-empty-state-image';/,
  );
  assert.match(
    source,
    /<Empty[\s\S]*?image=\{\(\s*<RepositoryEmptyStateImage \/>\s*\)\}/,
  );
  assert.doesNotMatch(source, /emptyState\.kind === 'repositoryPrompt' \?/);
  assert.doesNotMatch(source, /repositoryPromptImage/);
  assert.doesNotMatch(source, /EmptyIllustration/);
});

test('SecuritiesScreen loading and boxed empty states share the same tokenized container styling', () => {
  const cssSource = fs.readFileSync(cssPath, 'utf8');

  assert.match(
    cssSource,
    /\.loadingWrap,\s*\.emptyWrap\s*\{[\s\S]*min-height:\s*600px;[\s\S]*border:\s*1px solid var\(--ant-color-border\);[\s\S]*border-radius:\s*var\(--ant-border-radius-lg,\s*12px\);[\s\S]*\}/,
  );
  assert.doesNotMatch(
    cssSource,
    /\.loadingWrap,\s*\.emptyWrap\s*\{[\s\S]*background:/,
  );
});

test('SecuritiesScreen root layout uses a 32px vertical gap', () => {
  const cssSource = fs.readFileSync(cssPath, 'utf8');

  assert.match(
    cssSource,
    /\.screen\s*\{[\s\S]*gap:\s*32px;[\s\S]*\}/,
  );
});

test('SecuritiesScreen title removes its bottom margin', () => {
  const cssSource = fs.readFileSync(cssPath, 'utf8');

  assert.match(
    cssSource,
    /\.title\s*\{[\s\S]*margin:\s*0 !important;[\s\S]*\}/,
  );
});
