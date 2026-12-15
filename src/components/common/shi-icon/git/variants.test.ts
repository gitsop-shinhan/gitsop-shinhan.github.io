import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { resolveGitIconVariantStyle } from './variants.ts';

const variantsSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-icon/git/variants.ts'),
  'utf8',
);

const themeColors = {
  green2: '#a',
  green6: '#i',
  blue2: '#e',
  blue6: '#f',
  purple2: '#g',
  purple6: '#h',
};

test('git icon variants use a unified 24px icon size', () => {
  assert.equal(resolveGitIconVariantStyle('root', themeColors).iconSize, 24);
  assert.equal(resolveGitIconVariantStyle('sub', themeColors).iconSize, 24);
  assert.equal(resolveGitIconVariantStyle('repository', themeColors).iconSize, 24);
});

test('root git archive variant uses the green2 and green6 token pair', () => {
  const resolved = resolveGitIconVariantStyle('root', themeColors);

  assert.equal(resolved.bgColor, themeColors.green2);
  assert.equal(resolved.iconColor, themeColors.green6);
});

test('sub git archive variant uses the purple token pair', () => {
  const resolved = resolveGitIconVariantStyle('sub', themeColors);

  assert.equal(resolved.bgColor, themeColors.purple2);
  assert.equal(resolved.iconColor, themeColors.purple6);
});

test('git icon variant source does not keep unused color tokens', () => {
  assert.doesNotMatch(variantsSource, /green5/);
  assert.doesNotMatch(variantsSource, /cyan1/);
  assert.doesNotMatch(variantsSource, /cyan5/);
});
